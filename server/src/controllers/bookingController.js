const prisma = require('../prisma');

// Helper to generate readable sequential/random booking number
function generateBookingNumber() {
  const random = Math.floor(1000 + Math.random() * 9000);
  return `SH-${new Date().getFullYear()}-${random}`;
}

// Create standard service booking
exports.createBooking = async (req, res) => {
  try {
    const customerId = req.user.id;
    const {
      serviceItemId,
      scheduledDate,
      timeSlot,
      customerName,
      customerPhone,
      serviceAddress,
      city,
      pincode,
      notes,
      paymentMethod = 'RAZORPAY'
    } = req.body;

    if (!serviceItemId || !scheduledDate || !timeSlot || !serviceAddress) {
      return res.status(400).json({ success: false, message: 'Missing required booking details.' });
    }

    const service = await prisma.serviceItem.findUnique({
      where: { id: serviceItemId },
      include: { provider: true }
    });

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    const convenienceFee = 49.0;
    const basePrice = service.price;
    const totalAmount = basePrice + convenienceFee;
    const bookingNumber = generateBookingNumber();

    const booking = await prisma.booking.create({
      data: {
        bookingNumber,
        customerId,
        providerId: service.providerId,
        serviceItemId: service.id,
        status: 'PENDING',
        scheduledDate: new Date(scheduledDate),
        timeSlot,
        customerName: customerName || req.user.name,
        customerPhone: customerPhone || req.user.phone || '',
        serviceAddress,
        city: city || service.provider.city,
        pincode: pincode || service.provider.pincode,
        notes,
        basePrice,
        convenienceFee,
        commissionRate: 0.10, // 10%
        totalAmount,
        payment: {
          create: {
            amount: totalAmount,
            paymentMethod: paymentMethod,
            status: paymentMethod === 'CASH_ON_DELIVERY' ? 'PENDING' : 'PAID',
            transactionId: paymentMethod !== 'CASH_ON_DELIVERY' ? `sim_tx_${Date.now()}` : null,
            paidAt: paymentMethod !== 'CASH_ON_DELIVERY' ? new Date() : null
          }
        }
      },
      include: {
        serviceItem: true,
        provider: { include: { user: true } },
        payment: true
      }
    });

    // Create notification for provider
    await prisma.notification.create({
      data: {
        userId: service.provider.userId,
        title: 'New Service Booking Request 📅',
        message: `You have a new booking #${booking.bookingNumber} for ${service.name} on ${new Date(scheduledDate).toLocaleDateString()} (${timeSlot}).`,
        type: 'BOOKING',
        link: '/provider/dashboard'
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Booking request placed successfully!',
      booking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    return res.status(500).json({ success: false, message: 'Failed to create booking.', error: error.message });
  }
};

// Customer: Get my bookings
exports.getCustomerBookings = async (req, res) => {
  try {
    const customerId = req.user.id;
    const { status } = req.query;

    const where = { customerId };
    if (status) {
      where.status = status;
    }

    const bookings = await prisma.booking.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        serviceItem: {
          include: { subcategory: true }
        },
        provider: {
          include: { user: true }
        },
        payment: true,
        review: true
      }
    });

    return res.json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve bookings.' });
  }
};

// Provider: Get my received bookings
exports.getProviderBookings = async (req, res) => {
  try {
    const profile = await prisma.providerProfile.findUnique({
      where: { userId: req.user.id }
    });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Provider profile not found.' });
    }

    const { status } = req.query;
    const where = { providerId: profile.id };
    if (status) {
      where.status = status;
    }

    const bookings = await prisma.booking.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: {
          select: { id: true, name: true, phone: true, email: true, avatar: true }
        },
        serviceItem: true,
        payment: true,
        review: true
      }
    });

    return res.json({ success: true, count: bookings.length, bookings });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve provider bookings.' });
  }
};

// Update Booking Status (Provider: Accept, Reject, In Progress, Complete; Customer: Cancel)
exports.updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // ACCEPTED, IN_PROGRESS, COMPLETED, CANCELLED

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { provider: true, customer: true, serviceItem: true }
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    // Role check
    const isCustomer = req.user.id === booking.customerId;
    const isProvider = req.user.id === booking.provider.userId;
    const isAdmin = req.user.role === 'ADMIN';

    if (!isCustomer && !isProvider && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Unauthorized to update this booking.' });
    }

    // Customer can only cancel if still pending or accepted
    if (isCustomer && !isAdmin && status !== 'CANCELLED') {
      return res.status(400).json({ success: false, message: 'Customers can only cancel bookings.' });
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: { status },
      include: { payment: true, serviceItem: true, provider: { include: { user: true } } }
    });

    // Notify customer on status update
    const notificationTarget = isProvider ? booking.customerId : booking.provider.userId;
    await prisma.notification.create({
      data: {
        userId: notificationTarget,
        title: `Booking #${booking.bookingNumber} Update: ${status}`,
        message: `Your booking status is now updated to: ${status}.`,
        type: 'BOOKING',
        link: isProvider ? '/customer/dashboard' : '/provider/dashboard'
      }
    });

    return res.json({
      success: true,
      message: `Booking status updated to ${status}.`,
      booking: updated
    });
  } catch (error) {
    console.error('Update booking status error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update booking status.' });
  }
};

// Quotation Requests: Customer requests custom quote
exports.createQuotationRequest = async (req, res) => {
  try {
    const customerId = req.user.id;
    const { serviceItemId, description, preferredDate, budgetMin, budgetMax } = req.body;

    const service = await prisma.serviceItem.findUnique({
      where: { id: serviceItemId },
      include: { provider: true }
    });

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    const quote = await prisma.quotationRequest.create({
      data: {
        customerId,
        providerId: service.providerId,
        serviceItemId,
        description,
        preferredDate: preferredDate ? new Date(preferredDate) : null,
        budgetMin: budgetMin ? parseFloat(budgetMin) : null,
        budgetMax: budgetMax ? parseFloat(budgetMax) : null,
        status: 'PENDING'
      },
      include: { serviceItem: true, provider: true }
    });

    return res.status(201).json({
      success: true,
      message: 'Quotation request submitted to provider!',
      quote
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to submit quotation request.' });
  }
};

// Provider submits quotation price offer
exports.respondToQuotation = async (req, res) => {
  try {
    const { id } = req.params;
    const { offeredPrice, notes } = req.body;

    const quote = await prisma.quotationRequest.findUnique({
      where: { id },
      include: { provider: true }
    });

    if (!quote || quote.provider.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized or quote not found.' });
    }

    const updated = await prisma.quotationRequest.update({
      where: { id },
      data: {
        offeredPrice: parseFloat(offeredPrice),
        notes,
        status: 'OFFERED'
      }
    });

    return res.json({
      success: true,
      message: 'Quotation offer sent to customer!',
      quote: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to respond to quotation.' });
  }
};
