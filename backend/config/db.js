const mongoose = require("mongoose");

// Cached connection (same pattern as RollCall) so it works locally and on serverless.
let cached = global._mongoose || (global._mongoose = { conn: null, promise: null });

const connectDB = async () => {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGO_URI);
  }
  cached.conn = await cached.promise;
  console.log("MongoDB Connected Successfully");
  return cached.conn;
};

module.exports = connectDB;
