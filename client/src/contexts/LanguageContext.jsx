import React, { createContext, useContext, useState, useEffect } from 'react';

const translations = {
  en: {
    tagline: 'Every Essential Service, All in One Place.',
    searchPlaceholder: 'Search for electricians, doctors, mechanics, cleaning...',
    locationPlaceholder: 'Enter city, area or PIN code',
    useCurrentLocation: 'Use my current location',
    findServices: 'Find Services',
    categoriesTitle: 'Browse Essential Categories',
    categoriesSubtitle: 'Verified experts ready to help with transparent pricing',
    verifiedBadge: 'Verified Pro',
    featuredBadge: 'Featured',
    bookNow: 'Book Now',
    getQuote: 'Request Quote',
    callNow: 'Call Now',
    whatsapp: 'WhatsApp',
    rating: 'Rating',
    reviews: 'Reviews',
    experience: 'Experience',
    workingHours: 'Working Hours',
    availableToday: 'Available Today',
    homeMaintenance: 'Home Maintenance',
    healthcare: 'Healthcare',
    otherEssentials: 'Other Essentials',
    login: 'Log In',
    register: 'Sign Up',
    becomeProvider: 'Join as Provider',
    adminPanel: 'Admin Panel',
    dashboard: 'Dashboard',
    logout: 'Logout',
    allCategories: 'All Categories',
    price: 'Price',
    startingFrom: 'Starting from',
    viewProfile: 'View Profile',
    filters: 'Filters',
    sortBy: 'Sort By',
    relevance: 'Relevance',
    ratingHighToLow: 'Highest Rated',
    priceLowToHigh: 'Price: Low to High',
    distanceNearest: 'Nearest First',
    emergencyAmbulance: 'Emergency Ambulance: 108'
  },
  ta: {
    tagline: 'அனைத்து அத்தியாவசிய சேவைகளும் ஒரே இடத்தில்.',
    searchPlaceholder: 'எலக்ட்ரீஷியன், மருத்துவர், மெக்கானிக், துப்புரவு போன்றவற்றைத் தேடுங்கள்...',
    locationPlaceholder: 'ஊர், பகுதி அல்லது பின்கோட் உள்ளிடவும்',
    useCurrentLocation: 'எனது தற்போதைய இருப்பிடத்தைப் பயன்படுத்துக',
    findServices: 'சேவைகளைக் கண்டறியவும்',
    categoriesTitle: 'அத்தியாவசிய சேவை பிரிவுகள்',
    categoriesSubtitle: 'வெளிப்படையான விலையுடன் நம்பகமான நிபுணர்கள்',
    verifiedBadge: 'சரிபார்க்கப்பட்ட நிபுணர்',
    featuredBadge: 'சிறப்பம்சம்',
    bookNow: 'இப்போதே பதிவு செய்',
    getQuote: 'விலை மதிப்பீடு பெறுக',
    callNow: 'அழைக்க',
    whatsapp: 'வாட்ஸ்அப்',
    rating: 'மதிப்பீடு',
    reviews: 'விமர்சனங்கள்',
    experience: 'அனுபவம்',
    workingHours: 'பணி நேரம்',
    availableToday: 'இன்று கிடைக்கும்',
    homeMaintenance: 'வீட்டு பராமரிப்பு',
    healthcare: 'மருத்துவம் & சுகாதாரம்',
    otherEssentials: 'இதர சேவைகள்',
    login: 'உள்நுழைக',
    register: 'பதிவு செய்க',
    becomeProvider: 'சேவை வழங்குநராக இணையுங்கள்',
    adminPanel: 'நிர்வாக பலகை',
    dashboard: 'டாஷ்போர்டு',
    logout: 'வெளியேறு',
    allCategories: 'அனைத்து பிரிவுகள்',
    price: 'விலை',
    startingFrom: 'தொடக்க விலை',
    viewProfile: 'சுயவிவரம் பார்க்க',
    filters: 'வடிகட்டிகள்',
    sortBy: 'வரிசைப்படுத்து',
    relevance: 'பொருத்தம்',
    ratingHighToLow: 'அதிக மதிப்பீடு',
    priceLowToHigh: 'விலை: குறைவு முதல் அதிகம்',
    distanceNearest: 'அருகிலுள்ளவை',
    emergencyAmbulance: 'அவசர ஆம்புலன்ஸ்: 108'
  }
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => localStorage.getItem('sh_language') || 'en');

  useEffect(() => {
    localStorage.setItem('sh_language', lang);
  }, [lang]);

  const toggleLanguage = () => {
    setLang(prev => (prev === 'en' ? 'ta' : 'en'));
  };

  const t = (key) => {
    return translations[lang]?.[key] || translations['en']?.[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
