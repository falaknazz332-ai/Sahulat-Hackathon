const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, unique: true }, // one payment per booking
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true },
    idempotencyKey: { type: String, required: true },
    status: { type: String, enum: ["pending", "success"], default: "pending" },
    receiptNumber: { type: String, required: true },
    balanceAfter: Number,
    paidAt: Date,
  },
  { timestamps: true }
);

// Same customer + same key = same payment, never a second charge
paymentSchema.index({ customer: 1, idempotencyKey: 1 }, { unique: true });

module.exports = mongoose.model("Payment", paymentSchema);
