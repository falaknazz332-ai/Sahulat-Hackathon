const mongoose = require("mongoose");

const providerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    category: { type: String, required: true, trim: true },
    areas: [{ type: String, lowercase: true, trim: true }],
    baseRate: { type: Number, default: 0, min: 0 },
    bio: { type: String, trim: true },
    documents: [
      {
        _id: false,
        name: String,
        url: String,
        publicId: String,
      },
    ],
    status: { type: String, enum: ["pending", "verified", "rejected"], default: "pending" },
    rejectionReason: String,
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedAt: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Provider", providerSchema);
