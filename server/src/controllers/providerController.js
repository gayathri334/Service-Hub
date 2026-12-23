const prisma = require('../prisma');

// Haversine formula to calculate distance in km
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

// Search and list providers
exports.searchProviders = async (req, res) => {
  try {
    const {
      keyword,
      category,
      subcategory,
      location,
      pincode,
      lat,
      lng,
      minRating,
      verifiedOnly,
      availableOnly,
      minPrice,
      maxPrice,
      sortBy = 'relevance'
    } = req.query;

    const where = {
      // Must be approved to appear in public search
      verificationStatus: 'APPROVED'
    };

    if (verifiedOnly === 'true') {
      where.isVerified = true;
    }

    if (availableOnly === 'true') {
      where.isAvailableToday = true;
    }

    if (minRating) {
      where.ratingAvg = { gte: parseFloat(minRating) };
    }

    if (pincode) {
      where.pincode = { contains: pincode };
    } else if (location) {
      where.OR = [
        { city: { contains: location } },
        { area: { contains: location } },
        { address: { contains: location } }
      ];
    }

    if (subcategory) {
      where.services = {
        some: {
          subcategory: {
            OR: [
              { slug: subcategory },
              { id: subcategory },
              { name: { contains: subcategory } }
            ]
          }
        }
      };
    } else if (category) {
      where.services = {
        some: {
          subcategory: {
            category: {
              OR: [
                { slug: category },
                { id: category },
                { name: { contains: category } }
              ]
            }
          }
        }
      };
    }

    let providers = await prisma.providerProfile.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, avatar: true, email: true, phone: true }
        },
        services: {
          include: {
            subcategory: {
              include: { category: true }
            }
          }
        },
        _count: {
          select: { reviewsReceived: true, bookings: true }
        }
      }
    });

    // Keyword filter on businessName, bio or service names
    if (keyword && keyword.trim() !== '') {
      const q = keyword.toLowerCase().trim();
      providers = providers.filter(p => {
        const matchName = p.businessName.toLowerCase().includes(q);
        const matchBio = p.bio ? p.bio.toLowerCase().includes(q) : false;
        const matchArea = p.area.toLowerCase().includes(q);
        const matchService = p.services.some(s => s.name.toLowerCase().includes(q) || (s.description && s.description.toLowerCase().includes(q)));
        return matchName || matchBio || matchArea || matchService;
      });
    }

    // Price range filtering (check provider minimum service price)
    if (minPrice || maxPrice) {
      const minP = minPrice ? parseFloat(minPrice) : 0;
      const maxP = maxPrice ? parseFloat(maxPrice) : Infinity;

      providers = providers.filter(p => {
        return p.services.some(s => s.price >= minP && s.price <= maxP);
      });
    }

    // Compute distance if lat/lng are provided
    const userLat = lat ? parseFloat(lat) : null;
    const userLng = lng ? parseFloat(lng) : null;

    providers = providers.map(p => {
      let distanceKm = null;
      if (userLat && userLng) {
        distanceKm = calculateDistanceKm(userLat, userLng, p.latitude, p.longitude);
      }
      return {
        ...p,
        distanceKm
      };
    });

    // Sort providers
    if (sortBy === 'rating') {
      providers.sort((a, b) => b.ratingAvg - a.ratingAvg);
    } else if (sortBy === 'distance' && userLat && userLng) {
      providers.sort((a, b) => (a.distanceKm || 9999) - (b.distanceKm || 9999));
    } else if (sortBy === 'price_asc') {
      providers.sort((a, b) => {
        const minA = Math.min(...a.services.map(s => s.price), 999999);
        const minB = Math.min(...b.services.map(s => s.price), 999999);
        return minA - minB;
      });
    } else if (sortBy === 'price_desc') {
      providers.sort((a, b) => {
        const maxA = Math.max(...a.services.map(s => s.price), 0);
        const maxB = Math.max(...b.services.map(s => s.price), 0);
        return maxB - maxA;
      });
    } else {
      // Relevance: Featured providers first, then highest rating
      providers.sort((a, b) => {
        if (a.isFeatured && !b.isFeatured) return -1;
        if (!a.isFeatured && b.isFeatured) return 1;
        return b.ratingAvg - a.ratingAvg;
      });
    }

    return res.json({
      success: true,
      count: providers.length,
      providers
    });
  } catch (error) {
    console.error('Search providers error:', error);
    return res.status(500).json({ success: false, message: 'Failed to search providers.', error: error.message });
  }
};

// Get single provider profile details
exports.getProviderById = async (req, res) => {
  try {
    const { id } = req.params;

    const provider = await prisma.providerProfile.findFirst({
      where: {
        OR: [{ id }, { userId: id }]
      },
      include: {
        user: {
          select: { id: true, name: true, avatar: true, email: true, phone: true }
        },
        services: {
          include: {
            subcategory: {
              include: { category: true }
            }
          }
        },
        reviewsReceived: {
          where: { isModerated: true },
          orderBy: { createdAt: 'desc' },
          include: {
            customer: {
              select: { id: true, name: true, avatar: true }
            }
          }
        }
      }
    });

    if (!provider) {
      return res.status(404).json({ success: false, message: 'Provider profile not found.' });
    }

    return res.json({
      success: true,
      provider
    });
  } catch (error) {
    console.error('Get provider details error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve provider details.' });
  }
};

// Update Provider Profile (by provider user)
exports.updateProfile = async (req, res) => {
  try {
    const profile = await prisma.providerProfile.findUnique({
      where: { userId: req.user.id }
    });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Provider profile not found.' });
    }

    const {
      businessName,
      bio,
      experienceYears,
      qualifications,
      city,
      area,
      pincode,
      address,
      workingHours,
      isAvailableToday,
      serviceRadiusKm,
      whatsappNumber,
      callNumber,
      galleryJson
    } = req.body;

    const updated = await prisma.providerProfile.update({
      where: { id: profile.id },
      data: {
        businessName: businessName !== undefined ? businessName : profile.businessName,
        bio: bio !== undefined ? bio : profile.bio,
        experienceYears: experienceYears ? parseInt(experienceYears) : profile.experienceYears,
        qualifications: qualifications !== undefined ? qualifications : profile.qualifications,
        city: city !== undefined ? city : profile.city,
        area: area !== undefined ? area : profile.area,
        pincode: pincode !== undefined ? pincode : profile.pincode,
        address: address !== undefined ? address : profile.address,
        workingHours: workingHours !== undefined ? workingHours : profile.workingHours,
        isAvailableToday: isAvailableToday !== undefined ? Boolean(isAvailableToday) : profile.isAvailableToday,
        serviceRadiusKm: serviceRadiusKm ? parseFloat(serviceRadiusKm) : profile.serviceRadiusKm,
        whatsappNumber: whatsappNumber !== undefined ? whatsappNumber : profile.whatsappNumber,
        callNumber: callNumber !== undefined ? callNumber : profile.callNumber,
        galleryJson: galleryJson !== undefined ? galleryJson : profile.galleryJson
      }
    });

    return res.json({ success: true, message: 'Profile updated successfully!', profile: updated });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
};

// Upload documents for onboarding / verification
exports.uploadVerificationDocs = async (req, res) => {
  try {
    const profile = await prisma.providerProfile.findUnique({
      where: { userId: req.user.id }
    });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Provider profile not found.' });
    }

    const data = {
      verificationStatus: 'PENDING' // reset to pending on re-upload
    };

    if (req.files && req.files['idProof']) {
      data.idProofUrl = `/uploads/${req.files['idProof'][0].filename}`;
    }

    if (req.files && req.files['license']) {
      data.licenseUrl = `/uploads/${req.files['license'][0].filename}`;
    }

    const updated = await prisma.providerProfile.update({
      where: { id: profile.id },
      data
    });

    return res.json({
      success: true,
      message: 'Verification documents uploaded successfully! Your profile is in review.',
      profile: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to upload documents.' });
  }
};

// Manage Services
exports.addService = async (req, res) => {
  try {
    const profile = await prisma.providerProfile.findUnique({
      where: { userId: req.user.id }
    });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Provider profile not found.' });
    }

    const { name, subcategoryId, description, price, priceType, durationMinutes } = req.body;
    if (!name || !subcategoryId) {
      return res.status(400).json({ success: false, message: 'Service name and subcategory are required.' });
    }

    const service = await prisma.serviceItem.create({
      data: {
        providerId: profile.id,
        subcategoryId,
        name,
        description,
        price: price ? parseFloat(price) : 0.0,
        priceType: priceType || 'FIXED',
        durationMinutes: durationMinutes ? parseInt(durationMinutes) : 60
      },
      include: { subcategory: true }
    });

    return res.status(201).json({ success: true, message: 'Service added successfully!', service });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to add service.' });
  }
};

exports.deleteService = async (req, res) => {
  try {
    const { id } = req.params;
    const profile = await prisma.providerProfile.findUnique({ where: { userId: req.user.id } });

    const service = await prisma.serviceItem.findUnique({ where: { id } });
    if (!service || service.providerId !== profile.id) {
      return res.status(404).json({ success: false, message: 'Service not found or unauthorized.' });
    }

    await prisma.serviceItem.delete({ where: { id } });
    return res.json({ success: true, message: 'Service removed successfully.' });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to remove service.' });
  }
};

// Purchase Subscription / Featured Listing
exports.upgradeSubscription = async (req, res) => {
  try {
    const profile = await prisma.providerProfile.findUnique({ where: { userId: req.user.id } });
    const { tier, isFeatured } = req.body; // PRO, PREMIUM

    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 30); // 30-day billing cycle

    const updated = await prisma.providerProfile.update({
      where: { id: profile.id },
      data: {
        subscriptionTier: tier || 'PRO',
        subscriptionExpiry: expiryDate,
        isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : profile.isFeatured,
        featuredUntil: isFeatured ? expiryDate : profile.featuredUntil
      }
    });

    return res.json({
      success: true,
      message: `Successfully upgraded to ${tier} plan!`,
      profile: updated
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to update subscription.' });
  }
};

// Customer: Toggle Favorite
exports.toggleFavorite = async (req, res) => {
  try {
    const { providerId } = req.body;
    const userId = req.user.id;

    const existing = await prisma.favorite.findUnique({
      where: {
        userId_providerId: { userId, providerId }
      }
    });

    if (existing) {
      await prisma.favorite.delete({
        where: { id: existing.id }
      });
      return res.json({ success: true, isFavorite: false, message: 'Removed from favorites' });
    } else {
      await prisma.favorite.create({
        data: { userId, providerId }
      });
      return res.json({ success: true, isFavorite: true, message: 'Added to saved favorites!' });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to toggle favorite.' });
  }
};
