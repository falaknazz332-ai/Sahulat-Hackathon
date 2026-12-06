const Counter = require("../models/Counter");

// SH-2026-0001, SH-2026-0002 ... (atomic, safe under concurrent requests)
module.exports = async () => {
  const year = new Date().getFullYear();
  const counter = await Counter.findOneAndUpdate(
    { _id: `booking-${year}` },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `SH-${year}-${String(counter.seq).padStart(4, "0")}`;
};
