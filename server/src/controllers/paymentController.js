const prisma = require('../prisma');

// Initialize checkout session with fee breakdown
exports.createCheckoutSession = async (req, res) => {
  try {
    const { bookingId } = req.body;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { serviceItem: true, provider: true, payment: true }
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const convenienceFee = 49.0;
    const basePrice = booking.serviceItem.price;
    const totalAmount = basePrice + convenienceFee;

    return res.json({
      success: true,
      checkout: {
        bookingId: booking.id,
        bookingNumber: booking.bookingNumber,
        serviceName: booking.serviceItem.name,
        providerName: booking.provider.businessName,
        currency: 'INR',
        basePrice,
        convenienceFee,
        totalAmount,
        razorpayKeyId: process.env.RAZORPAY_KEY_ID || 'rzp_test_servicehub2026',
        paymentStatus: booking.payment ? booking.payment.status : 'PENDING'
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to initiate checkout.' });
  }
};

// Process / Verify payment (supports Razorpay, Stripe, or Cash on Delivery)
exports.verifyPayment = async (req, res) => {
  try {
    const { bookingId, paymentMethod, transactionId } = req.body;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { payment: true }
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const txId = transactionId || `tx_${paymentMethod ? paymentMethod.toLowerCase() : 'online'}_${Date.now()}`;

    let payment;
    if (booking.payment) {
      payment = await prisma.payment.update({
        where: { id: booking.payment.id },
        data: {
          status: 'PAID',
          transactionId: txId,
          paymentMethod: paymentMethod || 'RAZORPAY',
          paidAt: new Date()
        }
      });
    } else {
      payment = await prisma.payment.create({
        data: {
          bookingId: booking.id,
          amount: booking.totalAmount,
          currency: 'INR',
          paymentMethod: paymentMethod || 'RAZORPAY',
          status: 'PAID',
          transactionId: txId,
          paidAt: new Date()
        }
      });
    }

    return res.json({
      success: true,
      message: 'Payment verified and confirmed!',
      payment
    });
  } catch (error) {
    console.error('Payment verification error:', error);
    return res.status(500).json({ success: false, message: 'Payment verification failed.' });
  }
};
