const mongoose = require("mongoose");
const { STATUSES } = require("../utils/constants");

// One row per status change. Append-only: update/delete operations are blocked.
const schema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, index: true },
    status: { type: String, enum: STATUSES, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, required: true },
    note: String,
  },
  { timestamps: { createdAt: "at", updatedAt: false } }
);

const block = function (next) {
  next(new Error("Status history is immutable"));
};
[
  "updateOne", "updateMany", "findOneAndUpdate", "findOneAndReplace",
  "replaceOne", "deleteOne", "deleteMany", "findOneAndDelete",
].forEach((op) => schema.pre(op, block));

schema.pre("save", function (next) {
  if (!this.isNew) return next(new Error("Status history is immutable"));
  next();
});

module.exports = mongoose.model("StatusHistory", schema);
