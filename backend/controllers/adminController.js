const Booking = require("../models/Booking");
const Payment = require("../models/Payment");
const asyncHandler = require("../utils/asyncHandler");
const { STATUSES, norm } = require("../utils/constants");

const groupCount = (field) => Booking.aggregate([{ $group: { _id: `$${field}`, count: { $sum: 1 } } }, { $sort: { count: -1 } }]);

// GET /api/admin/stats
const stats = asyncHandler(async (req, res) => {
  const [byStatus, byCategory, byArea, revenueAgg, revenueByDay, total] = await Promise.all([
    groupCount("status"),
    groupCount("category"),
    groupCount("area"),
    Payment.aggregate([{ $match: { status: "success" } }, { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } }]),
    Payment.aggregate([
      { $match: { status: "success" } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$paidAt" } }, revenue: { $sum: "$amount" } } },
      { $sort: { _id: 1 } },
    ]),
    Booking.countDocuments(),
  ]);

  // make sure every status shows up, even with 0
  const statusMap = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  byStatus.forEach((s) => (statusMap[s._id] = s.count));

  res.json({
    totalBookings: total,
    byStatus: statusMap,
    byCategory,
    byArea,
    revenue: { total: revenueAgg[0] ? revenueAgg[0].total : 0, paidBookings: revenueAgg[0] ? revenueAgg[0].count : 0, byDay: revenueByDay },
  });
});

// GET /api/admin/bookings?status=&category=&area=&search=&page=&limit=
const searchBookings = asyncHandler(async (req, res) => {
  const { status, category, area, search, from, to } = req.query;
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(100, parseInt(req.query.limit) || 20);

  const q = {};
  if (status && STATUSES.includes(status)) q.status = status;
  if (category) q.category = category;
  if (area) q.area = norm(area);
  if (from || to) {
    q.createdAt = {};
    if (from) q.createdAt.$gte = new Date(from);
    if (to) q.createdAt.$lte = new Date(to);
  }
  if (search) {
    const safe = String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // escape regex chars
    q.$or = [{ trackingNumber: new RegExp(safe, "i") }, { address: new RegExp(safe, "i") }];
  }

  const [bookings, total] = await Promise.all([
    Booking.find(q).populate("customer provider", "name email").sort("-createdAt").skip((page - 1) * limit).limit(limit),
    Booking.countDocuments(q),
  ]);

  res.json({ page, limit, total, bookings });
});

module.exports = { stats, searchBookings };
