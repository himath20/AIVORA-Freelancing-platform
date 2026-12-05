const { sql } = require('../config/db');

const createNotification = async ({
    userId,
    userRole,
    title,
    message,
    notificationType,
    relatedId = null
}) => {
    try {
        if (!userId || !['client', 'freelancer', 'admin'].includes(userRole)) {
            throw new Error('Invalid notification recipient.');
        }

        const request = new sql.Request();

        request.input('userId', sql.Int, userId);
        request.input('userRole', sql.VarChar(20), userRole);
        request.input('title', sql.NVarChar(200), title);
        request.input('message', sql.NVarChar(500), message);
        request.input('notificationType', sql.VarChar(50), notificationType);
        request.input('relatedId', sql.Int, relatedId);

        await request.query(`
            INSERT INTO dbo.notification (
                user_id,
                user_role,
                title,
                message,
                notification_type,
                related_id
            )
            VALUES (
                @userId,
                @userRole,
                @title,
                @message,
                @notificationType,
                @relatedId
            )
        `);

        return true;

    } catch (error) {
        console.error('Create notification error:', error);
        return false;
    }
};

module.exports = { createNotification };