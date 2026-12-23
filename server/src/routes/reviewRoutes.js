const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { requireAuth, requireRole } = require('../middleware/auth');

// Add review (Strictly checked against completed booking)
router.post('/', requireAuth, reviewController.createReview);

// Provider reply to review
router.post('/:id/reply', requireAuth, requireRole('PROVIDER'), reviewController.replyReview);

module.exports = router;
