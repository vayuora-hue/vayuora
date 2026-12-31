/**
 * Popular Domestic (India) & International Airports for /flights
 */

export const DOMESTIC_AIRPORTS = [
  { code: 'IXR', cityHi: 'रांची', nameEn: 'Birsa Munda Airport', country: 'India', scope: 'domestic' },
  { code: 'DEL', cityHi: 'नई दिल्ली', nameEn: 'Indira Gandhi International', country: 'India', scope: 'domestic' },
  { code: 'BOM', cityHi: 'मुंबई', nameEn: 'Chhatrapati Shivaji Maharaj Intl', country: 'India', scope: 'domestic' },
  { code: 'BLR', cityHi: 'बेंगलुरु', nameEn: 'Kempegowda International', country: 'India', scope: 'domestic' },
  { code: 'CCU', cityHi: 'कोलकाता', nameEn: 'Netaji Subhas Chandra Bose Intl', country: 'India', scope: 'domestic' },
  { code: 'MAA', cityHi: 'चेन्नई', nameEn: 'Chennai International', country: 'India', scope: 'domestic' },
  { code: 'HYD', cityHi: 'हैदराबाद', nameEn: 'Rajiv Gandhi International', country: 'India', scope: 'domestic' },
  { code: 'PAT', cityHi: 'पटना', nameEn: 'Jay Prakash Narayan Airport', country: 'India', scope: 'domestic' },
  { code: 'PNQ', cityHi: 'पुणे', nameEn: 'Pune Airport', country: 'India', scope: 'domestic' },
  { code: 'AMD', cityHi: 'अहमदाबाद', nameEn: 'Sardar Vallabhbhai Patel Intl', country: 'India', scope: 'domestic' },
  { code: 'GAU', cityHi: 'गुवाहाटी', nameEn: 'Lokpriya Gopinath Bordoloi Intl', country: 'India', scope: 'domestic' },
  { code: 'GOI', cityHi: 'गोवा', nameEn: 'Dabolim Airport', country: 'India', scope: 'domestic' },
  { code: 'LKO', cityHi: 'लखनऊ', nameEn: 'Chaudhary Charan Singh Intl', country: 'India', scope: 'domestic' },
  { code: 'VNS', cityHi: 'वाराणसी', nameEn: 'Lal Bahadur Shastri Intl', country: 'India', scope: 'domestic' },
  { code: 'JAI', cityHi: 'जयपुर', nameEn: 'Jaipur International', country: 'India', scope: 'domestic' },
];

export const INTERNATIONAL_AIRPORTS = [
  { code: 'DXB', cityHi: 'दुबई', nameEn: 'Dubai International', country: 'UAE', scope: 'international' },
  { code: 'SIN', cityHi: 'सिंगापुर', nameEn: 'Singapore Changi', country: 'Singapore', scope: 'international' },
  { code: 'BKK', cityHi: 'बैंकॉक', nameEn: 'Suvarnabhumi Airport', country: 'Thailand', scope: 'international' },
  { code: 'LHR', cityHi: 'लंदन', nameEn: 'Heathrow Airport', country: 'UK', scope: 'international' },
  { code: 'JFK', cityHi: 'न्यूयॉर्क', nameEn: 'John F. Kennedy Intl', country: 'USA', scope: 'international' },
  { code: 'KUL', cityHi: 'कुआलालंपुर', nameEn: 'Kuala Lumpur Intl', country: 'Malaysia', scope: 'international' },
  { code: 'DOH', cityHi: 'दोहा', nameEn: 'Hamad International', country: 'Qatar', scope: 'international' },
  { code: 'AUH', cityHi: 'अबू धाबी', nameEn: 'Zayed International', country: 'UAE', scope: 'international' },
  { code: 'NRT', cityHi: 'टोक्यो', nameEn: 'Narita International', country: 'Japan', scope: 'international' },
  { code: 'CDG', cityHi: 'पेरिस', nameEn: 'Charles de Gaulle', country: 'France', scope: 'international' },
  { code: 'KTM', cityHi: 'काठमांडू', nameEn: 'Tribhuvan International', country: 'Nepal', scope: 'international' },
];

export const ALL_AIRPORTS = [...DOMESTIC_AIRPORTS, ...INTERNATIONAL_AIRPORTS];

export const CABIN_CLASSES = [
  { code: 'ECONOMY', label: 'Economy (इकोनॉमी)' },
  { code: 'PREMIUM_ECONOMY', label: 'Premium Economy (प्रीमियम इकोनॉमी)' },
  { code: 'BUSINESS', label: 'Business (बिज़नेस)' },
  { code: 'FIRST', label: 'First Class (फर्स्ट)' },
];
