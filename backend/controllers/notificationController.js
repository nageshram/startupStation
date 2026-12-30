import Notification from "../models/notification.js";

export const getUserNotifications = async (req, res) => {
  const notifications = await Notification.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(notifications);
};

export const markAsSeen = async (req, res) => {
  await Notification.updateMany({ user: req.user.id, seen: false }, { $set: { seen: true } });
  res.json({ message: 'Notifications marked as seen' });
};

export const clearAllNotifications = async (req, res) => {
  await Notification.deleteMany({ user: req.user.id });
  res.json({ message: 'All notifications cleared' });
};

export const createNotification = async (data) => {
  const notification = new Notification(data);
  await notification.save();
  return notification;
};