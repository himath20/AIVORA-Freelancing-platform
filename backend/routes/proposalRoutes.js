const express = require('express');
const router = express.Router();

const {
    submitProposal,
    getProjectProposals,
    getFreelancerProposals,
    rejectProposal
} = require('../controllers/proposalController');
const { verifyToken } = require('../middleware/authMiddleware');

// Submit a proposal
router.post('/:projectId', verifyToken, submitProposal);
// Reject a proposal
router.put('/reject/:proposalId', verifyToken, rejectProposal);

// Get freelancer's own proposals
router.get('/freelancer', verifyToken, getFreelancerProposals);

// Get proposals for a client's project
router.get('/:projectId', verifyToken, getProjectProposals);

module.exports = router;