const prisma = require('../prisma');

// Get high-level platform analytics
exports.getAnalytics = async (req, res) => {
  try {
    const totalUsers = await prisma.user.count({ where: { role: 'CUSTOMER' } });
    const totalProviders = await prisma.providerProfile.count();
    const pendingVerifications = await prisma.providerProfile.count({
      where: { verificationStatus: 'PENDING' }
    });
    const totalBookings = await prisma.booking.count();
    const completedBookings = await prisma.booking.count({ where: { status: 'COMPLETED' } });

    // Financial calculations
    const paidBookings = await prisma.booking.findMany({
      where: {
        payment: { status: 'PAID' }
      },
      select: { totalAmount: true, convenienceFee: true, commissionRate: true, basePrice: true }
    });

    const grossVolume = paidBookings.reduce((sum, b) => sum + b.totalAmount, 0);
    const convenienceFees = paidBookings.reduce((sum, b) => sum + b.convenienceFee, 0);
    const commissionEarned = paidBookings.reduce((sum, b) => sum + (b.basePrice * b.commissionRate), 0);
    const platformRevenue = convenienceFees + commissionEarned;

    // Recent activity list
    const recentBookings = await prisma.booking.findMany({
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { name: true, email: true } },
        provider: { select: { businessName: true } },
        serviceItem: { select: { name: true } },
        payment: true
      }
    });

    return res.json({
      success: true,
      analytics: {
        totalUsers,
        totalProviders,
        pendingVerifications,
        totalBookings,
        completedBookings,
        grossVolume: Math.round(grossVolume),
        platformRevenue: Math.round(platformRevenue),
        convenienceFees: Math.round(convenienceFees),
        commissionEarned: Math.round(commissionEarned),
        recentBookings
      }
    });
  } catch (error) {
    console.error('Admin analytics error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve analytics.' });
  }
};

// List all providers for verification review
exports.getProviders = async (req, res) => {
  try {
    const { status } = req.query;
    const where = {};
    if (status) {
      where.verificationStatus = status;
    }

    const providers = await prisma.providerProfile.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, isSuspended: true, createdAt: true } },
        services: true,
        _count: { select: { bookings: true, reviewsReceived: true } }
      }
    });

    return res.json({ success: true, count: providers.length, providers });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve providers.' });
  }
};

// Verify provider: Approve, Reject, or Request More Docs
exports.verifyProvider = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body; // APPROVED, REJECTED, MORE_DOCS_NEEDED

    if (!['APPROVED', 'REJECTED', 'MORE_DOCS_NEEDED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid verification status.' });
    }

    const isVerified = status === 'APPROVED';

    const updated = await prisma.providerProfile.update({
      where: { id },
      data: {
        verificationStatus: status,
        isVerified,
        rejectionReason: rejectionReason || null
      },
      include: { user: true }
    });

    // Notify provider user
    let notifTitle = 'Provider Profile Approved! 🎉';
    let notifMsg = 'Congratulations! Your profile has been approved and is now visible to customers.';
    if (status === 'REJECTED') {
      notifTitle = 'Verification Notice';
      notifMsg = `Your provider application was not approved. Reason: ${rejectionReason || 'Documents mismatch.'}`;
    } else if (status === 'MORE_DOCS_NEEDED') {
      notifTitle = 'Additional Documents Requested 📄';
      notifMsg = `Please upload additional verification documents: ${rejectionReason || 'Clear ID proof and certifications required.'}`;
    }

    await prisma.notification.create({
      data: {
        userId: updated.userId,
        title: notifTitle,
        message: notifMsg,
        type: 'SYSTEM',
        link: '/provider/onboarding'
      }
    });

    return res.json({
      success: true,
      message: `Provider status updated to ${status}.`,
      provider: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to verify provider.' });
  }
};

// List all users
exports.getUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const where = {};
    if (role) {
      where.role = role;
    }

    const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        providerProfile: true,
        _count: { select: { customerBookings: true } }
      }
    });

    return res.json({ success: true, count: users.length, users });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve users.' });
  }
};

// Suspend or unsuspend user
exports.toggleUserSuspension = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({ where: { id } });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (user.role === 'ADMIN') {
      return res.status(400).json({ success: false, message: 'Cannot suspend system administrator.' });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isSuspended: !user.isSuspended }
    });

    return res.json({
      success: true,
      message: `User ${updated.name} has been ${updated.isSuspended ? 'suspended' : 're-activated'}.`,
      user: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update user status.' });
  }
};

// Review moderation
exports.getReviews = async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { id: true, name: true, email: true } },
        provider: { select: { id: true, businessName: true } },
        booking: { select: { id: true, bookingNumber: true } }
      }
    });

    return res.json({ success: true, count: reviews.length, reviews });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve reviews.' });
  }
};

exports.moderateReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { isModerated } = req.body;

    const review = await prisma.review.update({
      where: { id },
      data: { isModerated: Boolean(isModerated) }
    });

    return res.json({ success: true, message: 'Review moderation updated.', review });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to moderate review.' });
  }
};
