const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');

// All admin routes protected by requireRole('ADMIN')
router.use(requireAuth, requireRole('ADMIN'));

router.get('/analytics', adminController.getAnalytics);
router.get('/providers', adminController.getProviders);
router.patch('/providers/:id/verify', adminController.verifyProvider);
router.get('/users', adminController.getUsers);
router.patch('/users/:id/suspend', adminController.toggleUserSuspension);
router.get('/reviews', adminController.getReviews);
router.patch('/reviews/:id/moderate', adminController.moderateReview);

module.exports = router;
