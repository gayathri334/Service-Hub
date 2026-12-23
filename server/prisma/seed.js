const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('--- Cleaning database ---');
  await prisma.notification.deleteMany();
  await prisma.message.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.review.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.quotationRequest.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.serviceItem.deleteMany();
  await prisma.providerProfile.deleteMany();
  await prisma.subcategory.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  console.log('--- Seeding Categories & Subcategories ---');
  const categoriesData = [
    {
      name: 'Home Maintenance',
      slug: 'home-maintenance',
      icon: 'Wrench',
      description: 'Expert repairs, electrical, plumbing, installations & deep cleaning for your home',
      displayOrder: 1,
      subcategories: [
        { name: 'Electricians', slug: 'electricians', icon: 'Zap', description: 'Wiring, switches, fuse repair, lighting installations' },
        { name: 'Plumbers', slug: 'plumbers', icon: 'Droplets', description: 'Leakage fixing, pipe repairs, tap and bathroom fittings' },
        { name: 'Carpenters', slug: 'carpenters', icon: 'Hammer', description: 'Furniture repair, modular woodwork, door and window locks' },
        { name: 'Painters', slug: 'painters', icon: 'Paintbrush', description: 'Interior, exterior, texture painting and waterproofing' },
        { name: 'AC & Appliance Repair', slug: 'ac-appliance-repair', icon: 'Tv', description: 'Air conditioner servicing, refrigerators, washing machines' },
        { name: 'Cleaning Professionals', slug: 'cleaning-professionals', icon: 'Sparkles', description: 'Deep home cleaning, sofa, carpet, kitchen & sanitization' }
      ]
    },
    {
      name: 'Healthcare',
      slug: 'healthcare',
      icon: 'HeartPulse',
      description: 'Consult licensed doctors, dentists, certified clinics, labs and emergency contacts',
      displayOrder: 2,
      subcategories: [
        { name: 'Doctors & Specialists', slug: 'doctors-specialists', icon: 'Stethoscope', description: 'General physicians, pediatricians, cardiologists, home consults' },
        { name: 'Dentists', slug: 'dentists', icon: 'Smile', description: 'Root canal, teeth whitening, orthodontics & oral hygiene' },
        { name: 'Clinics & Hospitals', slug: 'clinics-hospitals', icon: 'Building2', description: 'Outpatient clinics, day care surgery, multi-specialty care' },
        { name: 'Diagnostic Labs', slug: 'diagnostic-labs', icon: 'FlaskConical', description: 'Blood tests, pathology, home sample collection & digital reports' },
        { name: 'Ambulance Contacts', slug: 'ambulance-contacts', icon: 'Ambulance', description: '24/7 emergency response, ICU transport, patient transfers' }
      ]
    },
    {
      name: 'Other Essentials',
      slug: 'other-essentials',
      icon: 'LayoutGrid',
      description: 'Mechanics, tutors, legal advisors, pest control, movers & beauty experts',
      displayOrder: 3,
      subcategories: [
        { name: 'Mechanics & Automobile', slug: 'mechanics', icon: 'Car', description: 'Car & bike breakdown service, periodic maintenance, battery boost' },
        { name: 'Tutors & Teachers', slug: 'tutors-teachers', icon: 'GraduationCap', description: 'Math, science, coding, language training, competitive exam coaching' },
        { name: 'Legal Professionals', slug: 'legal-professionals', icon: 'Scale', description: 'Property verification, contracts, affidavits, corporate advice' },
        { name: 'Pest Control', slug: 'pest-control', icon: 'ShieldAlert', description: 'Termite, cockroach, rodent control & herbal fumigation' },
        { name: 'Movers & Packers', slug: 'movers-packers', icon: 'Truck', description: 'Safe home shifting, office relocation, vehicle transport' },
        { name: 'Beauty & Personal Care', slug: 'beauty-personal-care', icon: 'Scissors', description: 'Salon at home, haircut, styling, spa and bridal grooming' }
      ]
    }
  ];

  const subcategoryMap = {};

  for (const cat of categoriesData) {
    const createdCat = await prisma.category.create({
      data: {
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon,
        description: cat.description,
        displayOrder: cat.displayOrder,
        subcategories: {
          create: cat.subcategories.map((sub, idx) => ({
            name: sub.name,
            slug: sub.slug,
            icon: sub.icon,
            description: sub.description,
            displayOrder: idx + 1
          }))
        }
      },
      include: { subcategories: true }
    });

    createdCat.subcategories.forEach(sub => {
      subcategoryMap[sub.slug] = sub.id;
    });
  }

  console.log('--- Seeding Users ---');
  const defaultPassword = await bcrypt.hash('password123', 10);
  const adminPassword = await bcrypt.hash('admin123', 10);

  // Admin user
  const adminUser = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@servicehub.com',
      phone: '+91 98765 00000',
      passwordHash: adminPassword,
      role: 'ADMIN',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'
    }
  });

  // Regular Customer 1
  const customer1 = await prisma.user.create({
    data: {
      name: 'Rahul Sharma',
      email: 'customer@servicehub.com',
      phone: '+91 98765 11111',
      passwordHash: defaultPassword,
      role: 'CUSTOMER',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80'
    }
  });

  // Regular Customer 2
  const customer2 = await prisma.user.create({
    data: {
      name: 'Priya Sundaram',
      email: 'priya@example.com',
      phone: '+91 98765 22222',
      passwordHash: defaultPassword,
      role: 'CUSTOMER',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80'
    }
  });

  console.log('--- Seeding Providers & Services ---');

  const providersSeed = [
    {
      name: 'Karthik Electrical Works',
      email: 'karthik.electric@servicehub.com',
      phone: '+91 98401 23456',
      subSlug: 'electricians',
      businessName: 'SparkPro Electrical Solutions',
      bio: 'Government licensed Grade-A electrical contractor with 12+ years of residential & commercial wiring experience in Chennai.',
      experienceYears: 12,
      qualifications: 'Govt. Electrical Supervisor Licence (Class A), B.E. Electrical',
      city: 'Chennai',
      area: 'T. Nagar',
      pincode: '600017',
      address: '42, South Usman Road, T. Nagar, Chennai',
      latitude: 13.0418,
      longitude: 80.2341,
      serviceRadiusKm: 25.0,
      isVerified: true,
      verificationStatus: 'APPROVED',
      isFeatured: true,
      subscriptionTier: 'PREMIUM',
      ratingAvg: 4.9,
      ratingCount: 48,
      workingHours: 'Mon-Sun: 8:00 AM - 9:00 PM (Emergency Available)',
      whatsappNumber: '919840123456',
      callNumber: '+91 98401 23456',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80'
      ],
      services: [
        { name: 'Complete Home Electrical Checkup', price: 499, durationMinutes: 60, priceType: 'FIXED', description: 'Full safety audit, earthing check, MCB load testing and switchboard inspection.' },
        { name: 'Switchboard & Socket Installation', price: 199, durationMinutes: 30, priceType: 'FIXED', description: 'Safe replacement or new modular point wiring per point.' },
        { name: 'Inverter & Battery Wiring Setup', price: 850, durationMinutes: 90, priceType: 'FIXED', description: 'Dual line wiring, heavy inverter setup with circuit breaker protection.' },
        { name: 'Full House Rewiring', price: 4500, durationMinutes: 240, priceType: 'QUOTE_ONLY', description: 'Custom quotation based on 1BHK/2BHK/3BHK blueprint and conduit status.' }
      ]
    },
    {
      name: 'AquaCare Plumbing Services',
      email: 'aquacare.plumb@servicehub.com',
      phone: '+91 98402 34567',
      subSlug: 'plumbers',
      businessName: 'AquaCare Master Plumbers',
      bio: 'Quick 30-minute doorstep plumbing repair. Specialists in concealed pipe leak detection, bathroom fittings, and motor pump repairs.',
      experienceYears: 8,
      qualifications: 'Certified Master Plumber (ITI Mechanical), Grohe Certified Installer',
      city: 'Chennai',
      area: 'Mylapore',
      pincode: '600004',
      address: '18, Luz Church Road, Mylapore, Chennai',
      latitude: 13.0368,
      longitude: 80.2676,
      serviceRadiusKm: 20.0,
      isVerified: true,
      verificationStatus: 'APPROVED',
      isFeatured: true,
      subscriptionTier: 'PRO',
      ratingAvg: 4.8,
      ratingCount: 36,
      workingHours: 'Mon-Sat: 7:30 AM - 8:30 PM',
      whatsappNumber: '919840234567',
      callNumber: '+91 98402 34567',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80',
        'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=600&q=80'
      ],
      services: [
        { name: 'Pipe Leakage & Tap Fix', price: 299, durationMinutes: 45, priceType: 'FIXED', description: 'Fix dripping faucets, internal joint leakage, washers and cartridge changes.' },
        { name: 'Bathroom Sanitary Fitting Installation', price: 699, durationMinutes: 90, priceType: 'FIXED', description: 'Commode installation, washbasin mounting, and diverter valve fitting.' },
        { name: 'Water Tank Deep Cleaning', price: 1199, durationMinutes: 120, priceType: 'FIXED', description: 'High-pressure mechanized cleaning, anti-bacterial sludge removal & UV sanitization.' }
      ]
    },
    {
      name: 'Dr. Anita Sridhar, MD',
      email: 'dr.anita@servicehub.com',
      phone: '+91 98403 45678',
      subSlug: 'doctors-specialists',
      businessName: 'Dr. Anita Sridhar Family Clinic & Home Consult',
      bio: 'Senior Consultant Family Physician & Geriatric Specialist with 15+ years experience. Available for verified clinic and elderly home visits.',
      experienceYears: 15,
      qualifications: 'MBBS, MD (General Medicine), Royal College Fellow',
      city: 'Chennai',
      area: 'Adyar',
      pincode: '600020',
      address: '7th Avenue, Shastri Nagar, Adyar, Chennai',
      latitude: 13.0012,
      longitude: 80.2565,
      serviceRadiusKm: 15.0,
      isVerified: true,
      verificationStatus: 'APPROVED',
      isFeatured: true,
      subscriptionTier: 'PREMIUM',
      ratingAvg: 5.0,
      ratingCount: 62,
      workingHours: 'Mon-Sat: 9:00 AM - 1:00 PM & 4:30 PM - 8:00 PM',
      whatsappNumber: '919840345678',
      callNumber: '+91 98403 45678',
      avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=200&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=600&q=80'
      ],
      services: [
        { name: 'Elderly Home Care Consultation', price: 899, durationMinutes: 45, priceType: 'FIXED', description: 'Comprehensive geriatric visit, vitals check, chronic illness review and prescription.' },
        { name: 'Clinic Consultation & Diagnostics Review', price: 500, durationMinutes: 30, priceType: 'FIXED', description: 'Detailed diagnostic consultation, blood work review, and diet counseling.' }
      ]
    },
    {
      name: 'CoolBreeze AC & Appliance Care',
      email: 'coolbreeze@servicehub.com',
      phone: '+91 98404 56789',
      subSlug: 'ac-appliance-repair',
      businessName: 'CoolBreeze HVAC & Appliance Center',
      bio: 'Authorized service partners for Daikin, Voltas, LG, and Samsung. 100% genuine spares with a 90-day post-service warranty.',
      experienceYears: 9,
      qualifications: 'BEE Certified HVAC Technician, Diploma in Refrigeration',
      city: 'Chennai',
      area: 'Anna Nagar',
      pincode: '600040',
      address: '2nd Avenue, Block F, Anna Nagar West, Chennai',
      latitude: 13.0850,
      longitude: 80.2101,
      serviceRadiusKm: 30.0,
      isVerified: true,
      verificationStatus: 'APPROVED',
      isFeatured: false,
      subscriptionTier: 'PRO',
      ratingAvg: 4.7,
      ratingCount: 54,
      workingHours: 'Mon-Sun: 8:30 AM - 8:00 PM',
      whatsappNumber: '919840456789',
      callNumber: '+91 98404 56789',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80'
      ],
      services: [
        { name: 'Split AC Jet Foam Service', price: 599, durationMinutes: 60, priceType: 'FIXED', description: 'High pressure foam wash for indoor coil, blower, condenser and filter sterilizing.' },
        { name: 'AC Gas Refill & Leak Testing', price: 1899, durationMinutes: 90, priceType: 'FIXED', description: 'Nitrogen pressure leak detection, brazing, vacuum evacuation and pure R32/R410A gas charge.' },
        { name: 'Washing Machine Diagnosis & Fix', price: 349, durationMinutes: 45, priceType: 'FIXED', description: 'Spin motor, drain pump, PCB board error code troubleshooting and fixes.' }
      ]
    },
    {
      name: 'CleanMasters Professional Deep Clean',
      email: 'cleanmasters@servicehub.com',
      phone: '+91 98405 67890',
      subSlug: 'cleaning-professionals',
      businessName: 'CleanMasters Environmental Hygiene',
      bio: 'ISO 9001:2015 certified residential and commercial cleaning crew using hospital-grade Taski eco-friendly chemicals.',
      experienceYears: 6,
      qualifications: 'HACCP & ISSA Certified Cleaning Standards',
      city: 'Chennai',
      area: 'Velachery',
      pincode: '600042',
      address: '100 Feet Bypass Road, Velachery, Chennai',
      latitude: 12.9756,
      longitude: 80.2207,
      serviceRadiusKm: 25.0,
      isVerified: true,
      verificationStatus: 'APPROVED',
      isFeatured: true,
      subscriptionTier: 'PRO',
      ratingAvg: 4.8,
      ratingCount: 71,
      workingHours: 'Mon-Sun: 7:00 AM - 7:00 PM',
      whatsappNumber: '919840567890',
      callNumber: '+91 98405 67890',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80'
      ],
      services: [
        { name: 'Full Home Deep Cleaning (2 BHK)', price: 3499, durationMinutes: 300, priceType: 'FIXED', description: 'Intensive scrubbing of kitchen tiles, chimney de-greasing, bathroom descaling and floor buffing.' },
        { name: 'Fabric Sofa Shampoo & Extraction', price: 799, durationMinutes: 90, priceType: 'FIXED', description: 'Industrial vacuum suction, stain remover and sanitizing shampoo for 5-seater sofa.' }
      ]
    },
    {
      name: 'Advocate R. Venkatesh',
      email: 'venkatesh.legal@servicehub.com',
      phone: '+91 98406 78901',
      subSlug: 'legal-professionals',
      businessName: 'Venkatesh & Associates Legal Consultants',
      bio: 'Advocate practicing at the Madras High Court. 18+ years experience in property title verification, encumbrance vetting, agreement drafting and civil law.',
      experienceYears: 18,
      qualifications: 'B.A. B.L. (Hons), Bar Council of Tamil Nadu & Puducherry Regd.',
      city: 'Chennai',
      area: 'George Town',
      pincode: '600001',
      address: 'High Court Chambers Block, George Town, Chennai',
      latitude: 13.0878,
      longitude: 80.2885,
      serviceRadiusKm: 35.0,
      isVerified: true,
      verificationStatus: 'APPROVED',
      isFeatured: false,
      subscriptionTier: 'PRO',
      ratingAvg: 4.9,
      ratingCount: 29,
      workingHours: 'Mon-Fri: 10:00 AM - 6:30 PM',
      whatsappNumber: '919840678901',
      callNumber: '+91 98406 78901',
      avatar: 'https://images.unsplash.com/photo-1556157382-97eda2d62296?auto=format&fit=crop&w=200&q=80',
      gallery: [],
      services: [
        { name: 'Property Legal Opinion & Document Verification', price: 2999, durationMinutes: 60, priceType: 'FIXED', description: '30-year mother deed audit, patta/chitta check, encumbrance verification and written opinion.' },
        { name: 'Rental & Commercial Lease Agreement Drafting', price: 1499, durationMinutes: 45, priceType: 'FIXED', description: 'Customized clauses, e-stamping guidance and notary verification.' }
      ]
    },
    {
      name: 'SafeMove Packers & Logistics',
      email: 'safemove@servicehub.com',
      phone: '+91 98407 89012',
      subSlug: 'movers-packers',
      businessName: 'SafeMove Relocation Solutions',
      bio: 'Reliable doorstep packing with bubble wrap, corrugated sheets, dedicated moving trucks, and transit insurance for household goods.',
      experienceYears: 10,
      qualifications: 'Govt. Registered Logistics Operator, IBA Approved',
      city: 'Chennai',
      area: 'Tambaram',
      pincode: '600045',
      address: 'GST Road, Tambaram Sanatorium, Chennai',
      latitude: 12.9249,
      longitude: 80.1165,
      serviceRadiusKm: 50.0,
      isVerified: true,
      verificationStatus: 'APPROVED',
      isFeatured: true,
      subscriptionTier: 'FREE',
      ratingAvg: 4.6,
      ratingCount: 42,
      workingHours: 'Mon-Sun: 6:00 AM - 9:00 PM',
      whatsappNumber: '919840789012',
      callNumber: '+91 98407 89012',
      avatar: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=200&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1600518464441-9154a4dea21b?auto=format&fit=crop&w=600&q=80'
      ],
      services: [
        { name: 'Local Shifting (1 BHK/2 BHK) Custom Quote', price: 4999, durationMinutes: 360, priceType: 'QUOTE_ONLY', description: 'Multi-layer packing, loading, dedicated truck transport and assembly at destination.' }
      ]
    },
    {
      name: 'Ramesh Carpenter & Interiors',
      email: 'ramesh.wood@servicehub.com',
      phone: '+91 98408 90123',
      subSlug: 'carpenters',
      businessName: 'Sri Sai Wooden Arts & Repairs',
      bio: 'Master carpenter specializing in solid teak wood restorations, modular wardrobe hinge adjustments, and custom shelving.',
      experienceYears: 14,
      qualifications: 'Certified Furniture & Cabinetmaker',
      city: 'Chennai',
      area: 'Nungambakkam',
      pincode: '600034',
      address: 'Sterling Road, Nungambakkam, Chennai',
      latitude: 13.0604,
      longitude: 80.2435,
      serviceRadiusKm: 18.0,
      isVerified: false,
      verificationStatus: 'PENDING', // Great test case for Admin verification workflow!
      isFeatured: false,
      subscriptionTier: 'FREE',
      ratingAvg: 4.5,
      ratingCount: 12,
      workingHours: 'Mon-Sat: 9:00 AM - 6:30 PM',
      whatsappNumber: '919840890123',
      callNumber: '+91 98408 90123',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
      gallery: [],
      services: [
        { name: 'Door Lock & Latch Installation', price: 299, durationMinutes: 45, priceType: 'FIXED', description: 'Cylindrical locks, mortise handles, tower bolts, and alignment.' },
        { name: 'Modular Cabinet & Wardrobe Hinge Repair', price: 399, durationMinutes: 60, priceType: 'FIXED', description: 'Soft-close hinge replacement, drawer runner repairs.' }
      ]
    }
  ];

  let sampleBookingCompleted = null;

  for (const prov of providersSeed) {
    const user = await prisma.user.create({
      data: {
        name: prov.name,
        email: prov.email,
        phone: prov.phone,
        passwordHash: defaultPassword,
        role: 'PROVIDER',
        avatar: prov.avatar
      }
    });

    const subId = subcategoryMap[prov.subSlug];

    const profile = await prisma.providerProfile.create({
      data: {
        userId: user.id,
        businessName: prov.businessName,
        bio: prov.bio,
        experienceYears: prov.experienceYears,
        qualifications: prov.qualifications,
        city: prov.city,
        area: prov.area,
        pincode: prov.pincode,
        address: prov.address,
        latitude: prov.latitude,
        longitude: prov.longitude,
        serviceRadiusKm: prov.serviceRadiusKm,
        isVerified: prov.isVerified,
        verificationStatus: prov.verificationStatus,
        isFeatured: prov.isFeatured,
        subscriptionTier: prov.subscriptionTier,
        ratingAvg: prov.ratingAvg,
        ratingCount: prov.ratingCount,
        workingHours: prov.workingHours,
        whatsappNumber: prov.whatsappNumber,
        callNumber: prov.callNumber,
        galleryJson: JSON.stringify(prov.gallery)
      }
    });

    for (const s of prov.services) {
      const createdService = await prisma.serviceItem.create({
        data: {
          providerId: profile.id,
          subcategoryId: subId,
          name: s.name,
          description: s.description,
          price: s.price,
          priceType: s.priceType,
          durationMinutes: s.durationMinutes
        }
      });

      // Create a sample completed booking for Karthik Electric to demonstrate verified reviews & dashboard
      if (prov.subSlug === 'electricians' && !sampleBookingCompleted) {
        sampleBookingCompleted = await prisma.booking.create({
          data: {
            bookingNumber: 'SH-2026-1001',
            customerId: customer1.id,
            providerId: profile.id,
            serviceItemId: createdService.id,
            status: 'COMPLETED',
            scheduledDate: new Date('2026-10-20T10:00:00Z'),
            timeSlot: '10:00 AM - 12:00 PM',
            customerName: customer1.name,
            customerPhone: customer1.phone || '9876511111',
            serviceAddress: 'Flat 4B, Emerald Heights, T. Nagar, Chennai',
            city: 'Chennai',
            pincode: '600017',
            notes: 'Main MCB switch keeps tripping when AC is turned on.',
            basePrice: 499.0,
            convenienceFee: 49.0,
            commissionRate: 0.10,
            totalAmount: 548.0,
            payment: {
              create: {
                amount: 548.0,
                paymentMethod: 'RAZORPAY',
                status: 'PAID',
                transactionId: 'pay_Kth92837419',
                paidAt: new Date('2026-10-20T11:45:00Z')
              }
            },
            review: {
              create: {
                customerId: customer1.id,
                providerId: profile.id,
                rating: 5,
                comment: 'Prompt arrival within 25 minutes! Karthik diagnosed the faulty neutral wire in 10 minutes and replaced the damaged breaker cleanly. Highly recommended!',
                providerReply: 'Thank you Mr. Rahul for trusting SparkPro. Always glad to assist!'
              }
            }
          }
        });

        // Add a second pending booking
        await prisma.booking.create({
          data: {
            bookingNumber: 'SH-2026-1002',
            customerId: customer2.id,
            providerId: profile.id,
            serviceItemId: createdService.id,
            status: 'PENDING',
            scheduledDate: new Date('2026-10-29T14:00:00Z'),
            timeSlot: '02:00 PM - 04:00 PM',
            customerName: customer2.name,
            customerPhone: customer2.phone || '9876522222',
            serviceAddress: '12, Crescent Park Street, T. Nagar',
            city: 'Chennai',
            pincode: '600017',
            notes: 'Need heavy socket installed for 2-ton inverter AC.',
            basePrice: 499.0,
            convenienceFee: 49.0,
            commissionRate: 0.10,
            totalAmount: 548.0
          }
        });
      }
    }
  }

  // Sample favorite for Rahul Sharma
  const karthikProf = await prisma.providerProfile.findFirst({ where: { businessName: 'SparkPro Electrical Solutions' } });
  if (karthikProf) {
    await prisma.favorite.create({
      data: {
        userId: customer1.id,
        providerId: karthikProf.id
      }
    });

    // Sample welcome notification
    await prisma.notification.create({
      data: {
        userId: customer1.id,
        title: 'Welcome to Service Hub! 🎉',
        message: 'Discover verified professionals in Home Maintenance, Healthcare, and Essentials.',
        type: 'SYSTEM'
      }
    });
  }

  console.log('--- Database seeding completed successfully! ---');
  console.log('Sample Accounts Created:');
  console.log('1. Admin: admin@servicehub.com / admin123');
  console.log('2. Customer: customer@servicehub.com / password123');
  console.log('3. Provider (Karthik Electric): karthik.electric@servicehub.com / password123');
  console.log('4. Provider (Pending Verification): ramesh.wood@servicehub.com / password123');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
