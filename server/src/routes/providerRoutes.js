const express = require('express');
const router = express.Router();
const providerController = require('../controllers/providerController');
const { requireAuth, requireRole } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public search and profile
router.get('/search', providerController.searchProviders);
router.get('/:id', providerController.getProviderById);

// Customer toggling saved favorite
router.post('/favorite', requireAuth, providerController.toggleFavorite);

// Provider authenticated actions
router.put('/profile', requireAuth, requireRole('PROVIDER'), providerController.updateProfile);
router.post(
  '/documents',
  requireAuth,
  requireRole('PROVIDER'),
  upload.fields([
    { name: 'idProof', maxCount: 1 },
    { name: 'license', maxCount: 1 }
  ]),
  providerController.uploadVerificationDocs
);
router.post('/services', requireAuth, requireRole('PROVIDER'), providerController.addService);
router.delete('/services/:id', requireAuth, requireRole('PROVIDER'), providerController.deleteService);
router.post('/subscription', requireAuth, requireRole('PROVIDER'), providerController.upgradeSubscription);

module.exports = router;
