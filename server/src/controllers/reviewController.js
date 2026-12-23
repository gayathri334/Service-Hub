const prisma = require('../prisma');

// Submit review: strictly for verified completed bookings
exports.createReview = async (req, res) => {
  try {
    const customerId = req.user.id;
    const { bookingId, rating, comment } = req.body;

    if (!bookingId || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'Booking ID, rating (1-5), and written comment are required.' });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { review: true }
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    if (booking.customerId !== customerId) {
      return res.status(403).json({ success: false, message: 'You can only review bookings made by your account.' });
    }

    // STRICT RULE: Only completed bookings can be reviewed
    if (booking.status !== 'COMPLETED') {
      return res.status(400).json({
        success: false,
        message: 'Reviews are only permitted for successfully completed services.'
      });
    }

    if (booking.review) {
      return res.status(400).json({ success: false, message: 'You have already submitted a review for this booking.' });
    }

    const review = await prisma.review.create({
      data: {
        bookingId: booking.id,
        customerId,
        providerId: booking.providerId,
        rating: Math.min(5, Math.max(1, parseInt(rating))),
        comment
      }
    });

    // Recompute provider average rating and count
    const allReviews = await prisma.review.findMany({
      where: { providerId: booking.providerId, isModerated: true }
    });

    const totalRatings = allReviews.reduce((sum, r) => sum + r.rating, 0);
    const avg = totalRatings / allReviews.length;

    await prisma.providerProfile.update({
      where: { id: booking.providerId },
      data: {
        ratingAvg: Math.round(avg * 10) / 10,
        ratingCount: allReviews.length
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you for your review!',
      review
    });
  } catch (error) {
    console.error('Create review error:', error);
    return res.status(500).json({ success: false, message: 'Failed to submit review.', error: error.message });
  }
};

// Provider: Reply to a review
exports.replyReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { reply } = req.body;

    const review = await prisma.review.findUnique({
      where: { id },
      include: { provider: true }
    });

    if (!review || review.provider.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized or review not found.' });
    }

    const updated = await prisma.review.update({
      where: { id },
      data: {
        providerReply: reply,
        repliedAt: new Date()
      }
    });

    return res.json({
      success: true,
      message: 'Reply posted successfully.',
      review: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to post reply.' });
  }
};
