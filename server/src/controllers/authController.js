const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma');
const { JWT_SECRET } = require('../middleware/auth');

// In-memory OTP storage for demonstration/testing
const otpStore = new Map();

exports.register = async (req, res) => {
  try {
    const { name, email, phone, password, role, businessName, subcategoryId, city, area, pincode } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const assignedRole = role === 'PROVIDER' ? 'PROVIDER' : 'CUSTOMER';

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone,
        passwordHash,
        role: assignedRole,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=2563eb&color=fff`
      }
    });

    // If registered as a provider, automatically create initial ProviderProfile
    if (assignedRole === 'PROVIDER') {
      await prisma.providerProfile.create({
        data: {
          userId: user.id,
          businessName: businessName || `${name}'s Services`,
          city: city || 'Chennai',
          area: area || 'Central',
          pincode: pincode || '600001',
          verificationStatus: 'PENDING'
        }
      });
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    const fullUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: { providerProfile: true }
    });

    return res.status(201).json({
      success: true,
      message: 'Registration successful!',
      token,
      user: {
        id: fullUser.id,
        name: fullUser.name,
        email: fullUser.email,
        phone: fullUser.phone,
        role: fullUser.role,
        avatar: fullUser.avatar,
        providerProfile: fullUser.providerProfile
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    return res.status(500).json({ success: false, message: 'Server error during registration.', error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { providerProfile: true }
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    if (user.isSuspended) {
      return res.status(403).json({ success: false, message: 'This account has been suspended. Please contact support.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        providerProfile: user.providerProfile
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Server error during login.', error: error.message });
  }
};

exports.requestOtp = async (req, res) => {
  try {
    const { identifier } = req.body; // Phone or Email
    if (!identifier) {
      return res.status(400).json({ success: false, message: 'Phone number or email is required.' });
    }

    // Generate 6-digit OTP (e.g. 123456 for easy dev test or random in production)
    const otp = process.env.NODE_ENV === 'production' ? Math.floor(100000 + Math.random() * 900000).toString() : '123456';
    otpStore.set(identifier, { otp, expiresAt: Date.now() + 5 * 60 * 1000 });

    return res.json({
      success: true,
      message: `OTP sent successfully to ${identifier}! (For development/demo: use 123456)`,
      debugOtp: process.env.NODE_ENV !== 'production' ? otp : undefined
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to dispatch OTP.' });
  }
};

exports.verifyOtp = async (req, res) => {
  try {
    const { identifier, otp, name, role } = req.body;
    if (!identifier || !otp) {
      return res.status(400).json({ success: false, message: 'Identifier and OTP are required.' });
    }

    const stored = otpStore.get(identifier);
    if (!stored || stored.otp !== otp || Date.now() > stored.expiresAt) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP. Use 123456.' });
    }

    otpStore.delete(identifier);

    // Find existing user by email or phone, or create on the fly
    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier },
          { phone: identifier }
        ]
      },
      include: { providerProfile: true }
    });

    if (!user) {
      const isEmail = identifier.includes('@');
      const generatedEmail = isEmail ? identifier : `user_${Date.now()}@servicehub.com`;
      const generatedPhone = isEmail ? null : identifier;
      const defaultPassword = await bcrypt.hash('otp_authenticated_user', 10);
      const assignedName = name || (isEmail ? identifier.split('@')[0] : `User ${identifier.slice(-4)}`);

      user = await prisma.user.create({
        data: {
          name: assignedName,
          email: generatedEmail,
          phone: generatedPhone,
          passwordHash: defaultPassword,
          role: role || 'CUSTOMER',
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(assignedName)}&background=2563eb&color=fff`
        },
        include: { providerProfile: true }
      });
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      success: true,
      message: 'OTP verified successfully!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        providerProfile: user.providerProfile
      }
    });
  } catch (error) {
    console.error('OTP verify error:', error);
    return res.status(500).json({ success: false, message: 'Failed to verify OTP.' });
  }
};

exports.googleAuth = async (req, res) => {
  try {
    const { email, name, avatar, role } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Google email is required.' });
    }

    let user = await prisma.user.findUnique({
      where: { email },
      include: { providerProfile: true }
    });

    if (!user) {
      const dummyPassword = await bcrypt.hash(Math.random().toString(), 10);
      user = await prisma.user.create({
        data: {
          name: name || email.split('@')[0],
          email,
          passwordHash: dummyPassword,
          avatar: avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=2563eb&color=fff`,
          role: role || 'CUSTOMER'
        },
        include: { providerProfile: true }
      });
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      success: true,
      message: 'Google authentication successful!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        providerProfile: user.providerProfile
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Google authentication failed.' });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        providerProfile: {
          include: {
            services: { include: { subcategory: true } }
          }
        },
        favorites: {
          include: {
            provider: {
              include: { user: true, services: true }
            }
          }
        }
      }
    });

    return res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        providerProfile: user.providerProfile,
        favorites: user.favorites
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to fetch user session.' });
  }
};
