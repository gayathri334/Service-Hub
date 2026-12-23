const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { requireAuth, requireRole } = require('../middleware/auth');

// Public route to get dynamic categories
router.get('/', categoryController.getAllCategories);

// Admin routes to manage categories dynamically
router.get('/admin', requireAuth, requireRole('ADMIN'), categoryController.getAdminCategories);
router.post('/', requireAuth, requireRole('ADMIN'), categoryController.createCategory);
router.put('/:id', requireAuth, requireRole('ADMIN'), categoryController.updateCategory);
router.post('/subcategory', requireAuth, requireRole('ADMIN'), categoryController.createSubcategory);

module.exports = router;
