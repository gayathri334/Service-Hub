const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { requireAuth } = require('../middleware/auth');

router.post('/checkout-session', requireAuth, paymentController.createCheckoutSession);
router.post('/verify', requireAuth, paymentController.verifyPayment);

module.exports = router;
