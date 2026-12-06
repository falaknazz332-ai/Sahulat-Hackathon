const Payment = require("../models/Payment");
const Booking = require("../models/Booking");
const User = require("../models/User");
const notify = require("../utils/notify");
const asyncHandler = require("../utils/asyncHandler");
const HttpError = require("../utils/HttpError");

// GET /api/payments/wallet
const getWallet = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  res.json({ walletBalance: user.walletBalance });
});

// POST /api/payments/wallet/topup   body: { amount }   (simulated money)
const topUp = asyncHandler(async (req, res) => {
  const amount = Number(req.body.amount);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000) {
    throw new HttpError(400, "Amount must be between 1 and 100000");
  }
  const user = await User.findByIdAndUpdate(req.user.id, { $inc: { walletBalance: amount } }, { new: true });
  res.json({ message: "Wallet topped up (simulated)", walletBalance: user.walletBalance });
});

// POST /api/payments/bookings/:id/pay    header: Idempotency-Key: <unique string>
const payBooking = asyncHandler(async (req, res) => {
  const key = req.get("Idempotency-Key");
  if (!key || key.length < 8 || key.length > 100) {
    throw new HttpError(400, "Idempotency-Key header (8-100 chars) is required");
  }
  const customerId = req.user.id;

  const replay = (p) =>
    res.status(200).json({ message: "Payment already processed", replayed: true, payment: p });

  // Retry with the same key -> return the original result, never charge again
  const existing = await Payment.findOne({ customer: customerId, idempotencyKey: key });
  if (existing) {
    if (String(existing.booking) !== req.params.id) throw new HttpError(422, "Idempotency-Key was used for a different booking");
    if (existing.status === "pending") throw new HttpError(409, "Payment is still being processed");
    return replay(existing);
  }

  const booking = await Booking.findOne({ _id: req.params.id, customer: customerId });
  if (!booking) throw new HttpError(404, "Booking not found");
  if (booking.status === "Cancelled") throw new HttpError(400, "Cannot pay for a cancelled booking");

  // Step 1: CLAIM. The unique indexes (customer+key, booking) make a duplicate request fail here.
  let payment;
  try {
    payment = await Payment.create({
      booking: booking._id,
      customer: customerId,
      amount: booking.price,
      idempotencyKey: key,
      receiptNumber: booking.trackingNumber.replace("SH-", "RC-"),
    });
  } catch (err) {
    if (err.code === 11000) {
      const again = await Payment.findOne({ customer: customerId, idempotencyKey: key });
      if (again && again.status === "success") return replay(again);
      throw new HttpError(409, "This booking is already paid or being paid");
    }
    throw err;
  }

  // Step 2: DEBIT atomically, only if the balance is enough
  const debited = await User.findOneAndUpdate(
    { _id: customerId, walletBalance: { $gte: booking.price } },
    { $inc: { walletBalance: -booking.price } },
    { new: true }
  );
  if (!debited) {
    await Payment.deleteOne({ _id: payment._id }); // release the claim so they can top up and retry
    throw new HttpError(402, "Insufficient wallet balance");
  }

  // Step 3: CONFIRM
  payment.status = "success";
  payment.paidAt = new Date();
  payment.balanceAfter = debited.walletBalance;
  await payment.save();

  await notify(customerId, {
    type: "payment",
    title: "Payment successful",
    message: `PKR ${booking.price} paid for ${booking.trackingNumber}`,
    booking: booking._id,
  });

  res.status(201).json({ message: "Payment successful", replayed: false, payment });
});

// GET /api/payments/bookings/:id/receipt
const getReceipt = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate("customer provider", "name");
  if (!booking) throw new HttpError(404, "Receipt not found");

  const { role, id } = req.user;
  const allowed =
    role === "admin" ||
    (role === "customer" && String(booking.customer._id) === id) ||
    (role === "provider" && booking.provider && String(booking.provider._id) === id);
  if (!allowed) throw new HttpError(404, "Receipt not found");

  const payment = await Payment.findOne({ booking: booking._id, status: "success" });
  if (!payment) throw new HttpError(404, "This booking has not been paid yet");

  res.json({
    receipt: {
      receiptNumber: payment.receiptNumber,
      trackingNumber: booking.trackingNumber,
      customer: booking.customer.name,
      provider: booking.provider ? booking.provider.name : null,
      category: booking.category,
      area: booking.area,
      scheduledAt: booking.scheduledAt,
      amount: payment.amount,
      paidAt: payment.paidAt,
      method: "Sahulat Wallet (simulated)",
    },
  });
});

module.exports = { getWallet, topUp, payBooking, getReceipt };
