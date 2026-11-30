const { sql } = require('../config/db');

// Get notifications for the logged-in user
const getNotifications = async (req, res) => {
    try {
        const userId = req.user.userId;
        const userRole = req.user.role;

        const request = new sql.Request();

        request.input('userId', sql.Int, userId);
        request.input('userRole', sql.VarChar(20), userRole);

        const result = await request.query(`
            SELECT
                notification_id,
                title,
                message,
                notification_type,
                related_id,
                is_read,
                created_at
            FROM dbo.notification
            WHERE user_id = @userId
              AND user_role = @userRole
            ORDER BY created_at DESC
        `);

        return res.status(200).json({
            message: 'Notifications retrieved successfully!',
            total: result.recordset.length,
            notifications: result.recordset
        });

    } catch (error) {
        console.error('Get notifications error:', error);

        return res.status(500).json({
            message: 'Failed to retrieve notifications.'
        });
    }
};

// Mark one notification as read
const markNotificationAsRead = async (req, res) => {
    try {
        const userId = req.user.userId;
        const userRole = req.user.role;
        const notificationId = Number(req.params.notificationId);

        if (!Number.isInteger(notificationId) || notificationId <= 0) {
            return res.status(400).json({
                message: 'Invalid notification ID.'
            });
        }

        const request = new sql.Request();

        request.input('notificationId', sql.Int, notificationId);
        request.input('userId', sql.Int, userId);
        request.input('userRole', sql.VarChar(20), userRole);

        const result = await request.query(`
            UPDATE dbo.notification
            SET is_read = 1
            WHERE notification_id = @notificationId
              AND user_id = @userId
              AND user_role = @userRole;

            SELECT @@ROWCOUNT AS affectedRows;
        `);

        if (result.recordset[0].affectedRows === 0) {
            return res.status(404).json({
                message: 'Notification not found.'
            });
        }

        return res.status(200).json({
            message: 'Notification marked as read.'
        });

    } catch (error) {
        console.error('Mark notification as read error:', error);

        return res.status(500).json({
            message: 'Failed to update notification.'
        });
    }
};

// Mark all notifications as read
const markAllNotificationsAsRead = async (req, res) => {
    try {
        const request = new sql.Request();

        request.input('userId', sql.Int, req.user.userId);
        request.input('userRole', sql.VarChar(20), req.user.role);

        await request.query(`
            UPDATE dbo.notification
            SET is_read = 1
            WHERE user_id = @userId
              AND user_role = @userRole
              AND is_read = 0
        `);

        return res.status(200).json({
            message: 'All notifications marked as read.'
        });

    } catch (error) {
        console.error('Mark all notifications as read error:', error);

        return res.status(500).json({
            message: 'Failed to update notifications.'
        });
    }
};

module.exports = {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead
};