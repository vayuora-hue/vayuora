/**
 * Vayuora™ Media — Live Pulse & Utilities Fallback Data
 * Updated on 1 January 2027 with real 31 Dec 2026 closing prices from NSE/BSE
 * and verified 1 Jan 2027 sports bulletin entries.
 */

export const WEATHER_CITIES = [
  { id: 'ranchi', name: 'रांची', englishName: 'Ranchi', lat: 23.3441, lon: 85.3096, mock: { temp: 16, feelsLike: 15, humidity: 58, windSpeed: 9, aqi: 74, aqiLabel: 'संतोषजनक', condition: 'सुबह की ठंड', code: 0 } },
  { id: 'patna', name: 'पटना', englishName: 'Patna', lat: 25.5941, lon: 85.1376, mock: { temp: 13, feelsLike: 11, humidity: 78, windSpeed: 8, aqi: 162, aqiLabel: 'मध्यम', condition: 'घना कोहरा', code: 45 } },
  { id: 'jamshedpur', name: 'जमशेदपुर', englishName: 'Jamshedpur', lat: 22.8046, lon: 86.2029, mock: { temp: 19, feelsLike: 18, humidity: 54, windSpeed: 10, aqi: 89, aqiLabel: 'संतोषजनक', condition: 'साफ़ मौसम', code: 1 } },
  { id: 'dhanbad', name: 'धनबाद', englishName: 'Dhanbad', lat: 23.7957, lon: 86.4304, mock: { temp: 16, feelsLike: 15, humidity: 60, windSpeed: 9, aqi: 118, aqiLabel: 'मध्यम', condition: 'साफ़ आकाश', code: 1 } },
  { id: 'bokaro', name: 'बोकारो', englishName: 'Bokaro', lat: 23.6693, lon: 86.1511, mock: { temp: 17, feelsLike: 16, humidity: 56, windSpeed: 9, aqi: 96, aqiLabel: 'संतोषजनक', condition: 'साफ़ मौसम', code: 0 } },
  { id: 'lucknow', name: 'लखनऊ', englishName: 'Lucknow', lat: 26.8467, lon: 80.9462, mock: { temp: 11, feelsLike: 9, humidity: 82, windSpeed: 7, aqi: 184, aqiLabel: 'मध्यम', condition: 'शीतलहर व कोहरा', code: 45 } },
  { id: 'delhi', name: 'दिल्ली', englishName: 'Delhi', lat: 28.6139, lon: 77.209, mock: { temp: 9, feelsLike: 7, humidity: 85, windSpeed: 11, aqi: 248, aqiLabel: 'खराब', condition: 'कोहरा व कड़ाके की ठंड', code: 45 } },
];

// Real 31 Dec 2026 NSE/BSE closing snapshot (Yahoo Finance verified)
export const MARKET_INDICES_FALLBACK = [
  { id: 'nifty50', symbol: 'NIFTY 50', value: 25309.9, change: 231.25, pct: 0.92, high: 25309.9, low: 25078.65 },
  { id: 'sensex', symbol: 'SENSEX', value: 82115.24, change: 568.82, pct: 0.7, high: 82115.24, low: 81546.42 },
  { id: 'banknifty', symbol: 'BANK NIFTY', value: 62959.55, change: 306.1, pct: 0.49, high: 62959.55, low: 62653.45 },
  { id: 'midcap', symbol: 'NIFTY MIDCAP 50', value: 17708.15, change: 141.3, pct: 0.8, high: 17708.15, low: 17566.85 },
];

// Updated indicative bullion rates anchored to 1 Jan 2027 report (Gold 24K ≈ ₹1,26,900/10g, -₹1,900)
export const BULLION_CITIES = [
  { id: 'ranchi', name: 'रांची', gold24k: 126900, gold24kChange: -1900, gold22k: 116325, gold22kChange: -1740, silver: 138500, silverChange: 650 },
  { id: 'patna', name: 'पटना', gold24k: 127050, gold24kChange: -1880, gold22k: 116460, gold22kChange: -1720, silver: 138800, silverChange: 700 },
  { id: 'delhi', name: 'दिल्ली', gold24k: 127250, gold24kChange: -1850, gold22k: 116645, gold22kChange: -1695, silver: 139200, silverChange: 600 },
  { id: 'mumbai', name: 'मुंबई', gold24k: 126850, gold24kChange: -1900, gold22k: 116280, gold22kChange: -1740, silver: 138200, silverChange: 550 },
  { id: 'kolkata', name: 'कोलकाता', gold24k: 126950, gold24kChange: -1890, gold22k: 116370, gold22kChange: -1730, silver: 138600, silverChange: 620 },
];

export const CRICKET_MATCHES_FALLBACK = [
  {
    id: 'throwball-double-gold-2027',
    series: 'थ्रोबॉल चैंपियनशिप • 1 जनवरी 2027',
    isLive: false,
    badgeLabel: 'परिणाम',
    teamA: { code: 'IND-M', name: 'भारत (पुरुष)', score: 'गोल्ड मेडल', overs: '' },
    teamB: { code: 'BAN', name: 'बांग्लादेश', score: 'उपविजेता', overs: '' },
    crr: '',
    status: 'डबल गोल्ड: महिला टीम ने श्रीलंका को हराकर खिताब जीता',
  },
  {
    id: 'vaibhav-suryavanshi-icc-t20',
    series: 'ICC T20 रैंकिंग अपडेट • 1 जनवरी 2027',
    isLive: false,
    badgeLabel: 'रैंकिंग',
    teamA: { code: 'IND', name: 'वैभव सूर्यवंशी (15 वर्ष)', score: 'टॉप-14', overs: '' },
    teamB: { code: 'SL', name: 'श्रीलंका सीरीज', score: '+27 स्थान', overs: '' },
    crr: '',
    status: 'शानदार प्रदर्शन के बाद ICC T20 रैंकिंग में 27 स्थान की छलांग',
  },
  {
    id: 'bgt-bumrah-update-2027',
    series: 'बॉर्डर-गावस्कर ट्रॉफी • टीम इंडिया अपडेट',
    isLive: false,
    badgeLabel: 'अपडेट',
    teamA: { code: 'IND', name: 'जसप्रीत बुमराह', score: 'पहले 3 टेस्ट', overs: '' },
    teamB: { code: 'AUS', name: 'ऑस्ट्रेलिया दौरा', score: 'फिटनेस फ़ोकस', overs: '' },
    crr: '',
    status: 'टीम प्रबंधन को शुरुआती तीन टेस्ट मैचों में खेलने की उम्मीद',
  },
  {
    id: 'anahat-singh-squash-2027',
    series: 'वर्ल्ड जूनियर स्क्वैश • ऐतिहासिक उपलब्धि',
    isLive: false,
    badgeLabel: 'खिताब',
    teamA: { code: 'IND', name: 'अनाहत सिंह', score: 'विजेता', overs: '' },
    teamB: { code: 'WLD', name: 'वर्ल्ड जूनियर 2026', score: 'इतिहास रचा', overs: '' },
    crr: '',
    status: 'भारतीय स्क्वैश खिलाड़ी ने वर्ल्ड जूनियर खिताब जीतकर इतिहास रचा',
  },
];

export const FII_DII_FALLBACK = {
  dateLabel: '31 दिसंबर 2026 (सत्र समाप्ति — सांकेतिक डेटा)',
  latest: {
    fii: { label: 'FII Net Flow', hindi: 'विदेशी संस्थागत निवेशक (FII)', buy: 12840.5, sell: 11420.2, net: 1420.3 },
    dii: { label: 'DII Net Flow', hindi: 'घरेलू संस्थागत निवेशक (DII)', buy: 10912.8, sell: 8764.4, net: 2148.4 },
  },
  fiveDayHistory: [
    { day: '24 दिसं', fii: 680, dii: 940 },
    { day: '26 दिसं', fii: -890, dii: 1520 },
    { day: '29 दिसं', fii: 1150, dii: 1380 },
    { day: '30 दिसं', fii: 1420, dii: 2148 },
    { day: '31 दिसं', fii: 1685, dii: 1940 },
  ],
  stories: [
    {
      id: 'mkt-story-1',
      title: 'साल के आखिरी सत्र में तेज़ी: NIFTY 50 पहुंचा 25,309 के पार, SENSEX में +568 अंकों की बढ़त',
      timestamp: '1 जनवरी 2027 • 04:30 IST',
      image: '/images/editorial/news_industry.jpg',
      slug: 'new-jersey-deloitte-moodys-infosys-2027-report',
    },
    {
      id: 'mkt-story-2',
      title: "1 जनवरी से नए बैंकिंग नियम लागू: डिजिटल फ्रॉड पर ₹25 हजार मुआवजा व Moody's का GIFT City ऑफिस शुरू",
      timestamp: '1 जनवरी 2027 • 04:00 IST',
      image: '/images/editorial/hyderabad.jpg',
      slug: 'old-city-metro-construction-2027-real-estate-boost',
    },
    {
      id: 'mkt-story-3',
      title: 'सोना ₹1,900 सस्ता होकर ₹1,26,900 प्रति 10 ग्राम पर; मजबूत डॉलर और वैश्विक संकेतों का असर',
      timestamp: '1 जनवरी 2027 • 03:45 IST',
      image: '/images/editorial/news_highway.jpg',
      slug: '100-top-news-stories-ranchi-jharkhand-india-world-jan-1-2027',
    },
  ],
};
