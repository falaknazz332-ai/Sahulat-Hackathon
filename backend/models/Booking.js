const mongoose = require("mongoose");
const { STATUSES } = require("../utils/constants");

const bookingSchema = new mongoose.Schema(
  {
    trackingNumber: { type: String, required: true, unique: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    provider: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    category: { type: String, required: true, trim: true },
    area: { type: String, required: true, lowercase: true, trim: true },
    address: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    scheduledAt: { type: Date, required: true },
    price: { type: Number, required: true, min: 1 },
    status: { type: String, enum: STATUSES, default: "Requested", index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
