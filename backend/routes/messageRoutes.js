const express = require('express');
const router = express.Router();

const {
    getAssignmentMessages,
    sendAssignmentMessage
} = require('../controllers/messageController');

const { verifyToken } = require('../middleware/authMiddleware');

// Get messages for an assignment
router.get('/:assignmentId', verifyToken, getAssignmentMessages);

// Send a message for an assignment
router.post('/:assignmentId', verifyToken, sendAssignmentMessage);

module.exports = router;