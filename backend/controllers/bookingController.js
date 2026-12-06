const Booking = require("../models/Booking");
const StatusHistory = require("../models/StatusHistory");
const Provider = require("../models/Provider");
const nextTrackingNumber = require("../utils/trackingNumber");
const notify = require("../utils/notify");
const { emitToUser } = require("../socket");
const asyncHandler = require("../utils/asyncHandler");
const HttpError = require("../utils/HttpError");
const { TRANSITIONS, ACTORS, STATUSES, norm } = require("../utils/constants");

const POPULATE = [
  { path: "customer", select: "name" },
  { path: "provider", select: "name" },
];

// ---- ownership check: can this user see this booking? ----
const canAccess = async (booking, user) => {
  if (user.role === "admin") return true;
  if (user.role === "customer") return String(booking.customer._id || booking.customer) === user.id;
  if (user.role === "provider") {
    const assigned = booking.provider && String(booking.provider._id || booking.provider) === user.id;
    if (assigned) return true;
    // open job that matches this provider
    if (booking.status === "Requested" && !booking.provider) {
      const p = await Provider.findOne({ user: user.id, status: "verified" });
      return !!p && p.category === booking.category && p.areas.includes(booking.area);
    }
  }
  return false;
};

// POST /api/bookings  (customer)
const createBooking = asyncHandler(async (req, res) => {
  const { category, area, address, description, scheduledAt, providerId, price } = req.body;
  if (!area || !address || !scheduledAt) throw new HttpError(400, "Area, address and scheduledAt are required");

  const when = new Date(scheduledAt);
  if (isNaN(when) || when < new Date()) throw new HttpError(400, "scheduledAt must be a valid future date");

  let provider = null;
  let finalCategory = category;
  let finalPrice;

  if (providerId) {
    const p = await Provider.findOne({ user: providerId, status: "verified" });
    if (!p) throw new HttpError(400, "Provider not found or not verified");
    provider = p.user;
    finalCategory = p.category;
    finalPrice = p.baseRate;
  } else {
    finalPrice = Number(price);
  }
  if (!finalCategory) throw new HttpError(400, "Category is required");
  if (!Number.isFinite(finalPrice) || finalPrice <= 0) throw new HttpError(400, "A valid price is required");

  const booking = await Booking.create({
    trackingNumber: await nextTrackingNumber(),
    customer: req.user.id,
    provider,
    category: finalCategory,
    area: norm(area),
    address,
    description,
    scheduledAt: when,
    price: finalPrice,
  });

  await StatusHistory.create({ booking: booking._id, status: "Requested", changedBy: req.user.id, role: "customer" });

  // New-job alerts: the chosen provider, or every verified provider matching category + area
  const targets = provider
    ? [provider]
    : (await Provider.find({ status: "verified", category: finalCategory, areas: booking.area }).select("user")).map((p) => p.user);

  await Promise.all(
    targets.map((uid) =>
      notify(uid, {
        type: "new-job",
        title: "New job request",
        message: `${finalCategory} in ${booking.area} (${booking.trackingNumber})`,
        booking: booking._id,
      })
    )
  );

  res.status(201).json({ message: "Booking created", booking });
});

// GET /api/bookings   (?status=  &scope=open for providers)
const listBookings = asyncHandler(async (req, res) => {
  const q = {};

  if (req.user.role === "customer") q.customer = req.user.id;

  if (req.user.role === "provider") {
    if (req.query.scope === "open") {
      const p = await Provider.findOne({ user: req.user.id, status: "verified" });
      if (!p) throw new HttpError(403, "Only verified providers can see open jobs");
      Object.assign(q, { status: "Requested", provider: null, category: p.category, area: { $in: p.areas } });
    } else {
      q.provider = req.user.id;
    }
  }

  if (req.query.status && STATUSES.includes(req.query.status) && req.query.scope !== "open") {
    q.status = req.query.status;
  }

  const bookings = await Booking.find(q).populate(POPULATE).sort("-createdAt");
  res.json({ bookings });
});

// GET /api/bookings/:id
const getBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate(POPULATE);
  if (!booking || !(await canAccess(booking, req.user))) throw new HttpError(404, "Booking not found");
  res.json({ booking });
});

// GET /api/bookings/:id/history
const getHistory = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking || !(await canAccess(booking, req.user))) throw new HttpError(404, "Booking not found");
  const history = await StatusHistory.find({ booking: booking._id }).sort("at").populate("changedBy", "name");
  res.json({ history });
});

// PATCH /api/bookings/:id/status   body: { status, note }
const updateStatus = asyncHandler(async (req, res) => {
  const { status: next, note } = req.body;
  if (!STATUSES.includes(next)) throw new HttpError(400, "Invalid status");

  const booking = await Booking.findById(req.params.id);
  if (!booking || !(await canAccess(booking, req.user))) throw new HttpError(404, "Booking not found");

  const { role, id: userId } = req.user;

  // 1. Is this transition allowed at all?
  const adminCancel = role === "admin" && next === "Cancelled" && !["Completed", "Cancelled"].includes(booking.status);
  if (!adminCancel && !TRANSITIONS[booking.status].includes(next)) {
    throw new HttpError(400, `Cannot change status from "${booking.status}" to "${next}"`);
  }

  // 2. Is this role allowed to make it?
  if (!ACTORS[next].includes(role)) throw new HttpError(403, `A ${role} cannot set status "${next}"`);

  // 3. Role-specific ownership rules
  if (role === "provider") {
    if (next === "Accepted") {
      const p = await Provider.findOne({ user: userId, status: "verified" });
      if (!p) throw new HttpError(403, "Only verified providers can accept jobs");
    } else if (String(booking.provider) !== userId) {
      throw new HttpError(403, "This booking is not assigned to you");
    }
  }

  // 4. Atomic update: only succeeds if status is STILL what we read (prevents races / double-accept)
  const filter = { _id: booking._id, status: booking.status };
  const update = { status: next };
  if (next === "Accepted") {
    filter.$or = [{ provider: null }, { provider: userId }];
    update.provider = userId;
  }
  const updated = await Booking.findOneAndUpdate(filter, update, { new: true }).populate(POPULATE);
  if (!updated) throw new HttpError(409, "Booking was changed by someone else. Refresh and try again.");

  // 5. Append to the immutable history
  await StatusHistory.create({ booking: updated._id, status: next, changedBy: userId, role, note });

  // 6. Notify + live update
  const payload = { bookingId: updated._id, trackingNumber: updated.trackingNumber, status: next };
  const customerId = updated.customer._id;
  const providerId = updated.provider && updated.provider._id;

  const recipients = [customerId, providerId].filter((id) => id && String(id) !== userId);
  await Promise.all(
    recipients.map((uid) =>
      notify(uid, {
        type: "booking-status",
        title: `Booking ${updated.trackingNumber}: ${next}`,
        message: note,
        booking: updated._id,
      })
    )
  );
  [customerId, providerId].filter(Boolean).forEach((uid) => emitToUser(uid, "booking:status", payload));

  res.json({ message: `Status updated to ${next}`, booking: updated });
});

module.exports = { createBooking, listBookings, getBooking, getHistory, updateStatus };
