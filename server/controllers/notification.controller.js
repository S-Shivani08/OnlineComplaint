const {
  getUserNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead
} = require('../utils/notificationService');

const getNotifications = async (req, res, next) => {
  try {
    const notifications = await getUserNotifications(req.user._id, {
      limit: parseInt(req.query.limit, 10) || 40,
      unreadOnly: req.query.unread === 'true'
    });

    const unreadCount = await getUnreadCount(req.user._id);

    return res.status(200).json({
      success: true,
      count: notifications.length,
      unreadCount,
      data: notifications
    });
  } catch (error) {
    next(error);
  }
};

const readNotification = async (req, res, next) => {
  try {
    const notification = await markNotificationRead(req.params.id, req.user._id);
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found or access denied.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      data: notification
    });
  } catch (error) {
    next(error);
  }
};

const readAllNotifications = async (req, res, next) => {
  try {
    await markAllNotificationsRead(req.user._id);
    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  readNotification,
  readAllNotifications
};
