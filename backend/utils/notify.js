const Notification = require("../models/Notification");
const { emitToUser } = require("../socket");

// Store in MongoDB first, then push live over Socket.IO.
module.exports = async (userId, { type, title, message, booking }) => {
  const n = await Notification.create({ user: userId, type, title, message, booking });
  emitToUser(userId, "notification:new", n);
  return n;
};
