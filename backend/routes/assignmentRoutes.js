const express = require('express');
const router = express.Router();

const {
    acceptProposal,
    getFreelancerAssignments,
    getClientAssignments
} = require('../controllers/assignmentController');

const { verifyToken } = require('../middleware/authMiddleware');

// Accept a proposal
router.put('/accept/:proposalId', verifyToken, acceptProposal);

// Get freelancer assignments
router.get('/freelancer', verifyToken, getFreelancerAssignments);

// Get client assignments
router.get('/client', verifyToken, getClientAssignments);

module.exports = router;