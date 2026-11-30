const express = require('express');
const router = express.Router();

const {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead
} = require('../controllers/notificationController');

const { verifyToken } = require('../middleware/authMiddleware');

// Get logged-in user's notifications
router.get('/', verifyToken, getNotifications);

// Mark all notifications as read
router.put('/read-all', verifyToken, markAllNotificationsAsRead);

// Mark one notification as read
router.put('/:notificationId/read', verifyToken, markNotificationAsRead);

module.exports = router;