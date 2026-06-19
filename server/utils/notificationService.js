const Notification = require('../models/notification.model');

const createNotification = async ({ userId, type, title, message, relatedComplaint, metadata }) => {
  try {
    return await Notification.create({
      user: userId,
      type,
      title,
      message,
      relatedComplaint,
      metadata: metadata || {}
    });
  } catch (error) {
    console.error(`[NotificationService] Failed to create notification: ${error.message}`);
    return null;
  }
};

const getUserNotifications = async (userId, { limit = 20, unreadOnly = false } = {}) => {
  const query = { user: userId };
  if (unreadOnly) query.isRead = false;

  return await Notification.find(query)
    .sort('-createdAt')
    .limit(limit)
    .populate('relatedComplaint', 'complaintId title status');
};

const getUnreadCount = async (userId) => {
  return await Notification.countDocuments({ user: userId, isRead: false });
};

const markNotificationRead = async (notificationId, userId) => {
  return await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { isRead: true },
    { new: true }
  );
};

const markAllNotificationsRead = async (userId) => {
  return await Notification.updateMany({ user: userId, isRead: false }, { isRead: true });
};

module.exports = {
  createNotification,
  getUserNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead
};
