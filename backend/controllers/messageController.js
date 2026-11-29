const { sql } = require('../config/db');

// =====================================
// CHECK ASSIGNMENT ACCESS
// =====================================

const checkAssignmentAccess = async (assignmentId, userId, role) => {
    const request = new sql.Request();

    request.input('assignmentId', sql.Int, assignmentId);
    request.input('userId', sql.Int, userId);
    request.input('role', sql.VarChar(20), role);

    const result = await request.query(`
        SELECT pa.assignment_id
        FROM dbo.project_assignment pa
        INNER JOIN dbo.project p
            ON pa.project_id = p.project_id
        WHERE pa.assignment_id = @assignmentId
          AND (
              (@role = 'client' AND p.client_id = @userId)
              OR
              (@role = 'freelancer' AND pa.freelancer_id = @userId)
          )
    `);

    return result.recordset.length > 0;
};

// =====================================
// GET ASSIGNMENT MESSAGES
// =====================================

const getAssignmentMessages = async (req, res) => {
    try {
        const userId = req.user.userId;
        const role = req.user.role;
        const assignmentId = Number(req.params.assignmentId);

        if (!['client', 'freelancer'].includes(role)) {
            return res.status(403).json({
                message: 'Only clients and freelancers can access messages.'
            });
        }

        if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
            return res.status(400).json({
                message: 'Invalid assignment ID.'
            });
        }

        const hasAccess = await checkAssignmentAccess(
            assignmentId,
            userId,
            role
        );

        if (!hasAccess) {
            return res.status(403).json({
                message: 'You do not have access to this assignment.'
            });
        }

        const request = new sql.Request();

        request.input('assignmentId', sql.Int, assignmentId);

        const result = await request.query(`
            SELECT
                message_id,
                assignment_id,
                sender_id,
                sender_role,
                message_text,
                sent_at,
                is_read
            FROM dbo.assignment_message
            WHERE assignment_id = @assignmentId
            ORDER BY sent_at ASC, message_id ASC
        `);

        return res.status(200).json({
            message: 'Messages retrieved successfully!',
            total: result.recordset.length,
            messages: result.recordset
        });

    } catch (error) {
        console.error('Get messages error:', error);

        return res.status(500).json({
            message: 'Failed to retrieve messages.'
        });
    }
};

// =====================================
// SEND ASSIGNMENT MESSAGE
// =====================================

const sendAssignmentMessage = async (req, res) => {
    try {
        const userId = req.user.userId;
        const role = req.user.role;
        const assignmentId = Number(req.params.assignmentId);
        const messageText = req.body.message_text?.trim();

        if (!['client', 'freelancer'].includes(role)) {
            return res.status(403).json({
                message: 'Only clients and freelancers can send messages.'
            });
        }

        if (!Number.isInteger(assignmentId) || assignmentId <= 0) {
            return res.status(400).json({
                message: 'Invalid assignment ID.'
            });
        }

        if (!messageText) {
            return res.status(400).json({
                message: 'Message cannot be empty.'
            });
        }

        const hasAccess = await checkAssignmentAccess(
            assignmentId,
            userId,
            role
        );

        if (!hasAccess) {
            return res.status(403).json({
                message: 'You do not have access to this assignment.'
            });
        }

        const request = new sql.Request();

        request.input('assignmentId', sql.Int, assignmentId);
        request.input('senderId', sql.Int, userId);
        request.input('senderRole', sql.VarChar(20), role);
        request.input('messageText', sql.NVarChar(sql.MAX), messageText);

        const result = await request.query(`
            INSERT INTO dbo.assignment_message (
                assignment_id,
                sender_id,
                sender_role,
                message_text
            )
            OUTPUT
                INSERTED.message_id,
                INSERTED.assignment_id,
                INSERTED.sender_id,
                INSERTED.sender_role,
                INSERTED.message_text,
                INSERTED.sent_at,
                INSERTED.is_read
            VALUES (
                @assignmentId,
                @senderId,
                @senderRole,
                @messageText
            )
        `);

        return res.status(201).json({
            message: 'Message sent successfully!',
            data: result.recordset[0]
        });

    } catch (error) {
        console.error('Send message error:', error);

        return res.status(500).json({
            message: 'Failed to send message.'
        });
    }
};

module.exports = {
    getAssignmentMessages,
    sendAssignmentMessage
};