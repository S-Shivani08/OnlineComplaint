const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth.middleware');
const {
  getNotifications,
  readNotification,
  readAllNotifications
} = require('../controllers/notification.controller');

router.use(protect);

router.get('/', getNotifications);
router.patch('/:id/read', readNotification);
router.patch('/read-all', readAllNotifications);

module.exports = router;
