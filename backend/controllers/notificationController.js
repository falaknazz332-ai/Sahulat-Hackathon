const Notification = require("../models/Notification");
const asyncHandler = require("../utils/asyncHandler");
const HttpError = require("../utils/HttpError");

const list = asyncHandler(async (req, res) => {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ user: req.user.id }).sort("-createdAt").limit(50),
    Notification.countDocuments({ user: req.user.id, read: false }),
  ]);
  res.json({ unreadCount, notifications });
});

const markRead = asyncHandler(async (req, res) => {
  const n = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id }, // ownership check
    { read: true },
    { new: true }
  );
  if (!n) throw new HttpError(404, "Notification not found");
  res.json({ notification: n });
});

const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user.id, read: false }, { read: true });
  res.json({ message: "All notifications marked as read", unreadCount: 0 });
});

module.exports = { list, markRead, markAllRead };
