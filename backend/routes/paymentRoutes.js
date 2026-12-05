const express = require('express');
const router = express.Router();

const {
    createPayment,
    getAssignmentPayments,
    getClientPayments,
    getFreelancerPayments,
    updatePaymentStatus
} = require('../controllers/paymentController');

const { verifyToken } = require('../middleware/authMiddleware');

router.post('/', verifyToken, createPayment);
router.get('/client', verifyToken, getClientPayments);
router.get('/freelancer', verifyToken, getFreelancerPayments);
router.get('/:assignmentId', verifyToken, getAssignmentPayments);
router.put('/status/:paymentId', verifyToken, updatePaymentStatus);

module.exports = router;