const express = require('express');
const router = express.Router();

const {
    registerUser,
    loginUser,
    activateAdmin
} = require('../controllers/authController');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/activate-admin', activateAdmin);

module.exports = router;