const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.post('/', requireAuth, bookingController.createBooking);
router.get('/customer', requireAuth, bookingController.getCustomerBookings);
router.get('/provider', requireAuth, requireRole('PROVIDER'), bookingController.getProviderBookings);
router.patch('/:id/status', requireAuth, bookingController.updateBookingStatus);

// Custom Quotation flow
router.post('/quotation', requireAuth, bookingController.createQuotationRequest);
router.patch('/quotation/:id/respond', requireAuth, requireRole('PROVIDER'), bookingController.respondToQuotation);

module.exports = router;
