/**
 * Vayuora Media — Live Pulse & Utilities Mock / Fallback Data
 * Used as instant fallback when offline or before paid API keys are connected.
 */

export const WEATHER_CITIES = [
  { id: 'ranchi', name: 'रांची', englishName: 'Ranchi', lat: 23.3441, lon: 85.3096, mock: { temp: 19, feelsLike: 18, humidity: 52, windSpeed: 9, aqi: 74, aqiLabel: 'संतोषजनक', condition: 'साफ़ मौसम', code: 0 } },
  { id: 'patna', name: 'पटना', englishName: 'Patna', lat: 25.5941, lon: 85.1376, mock: { temp: 18, feelsLike: 17, humidity: 64, windSpeed: 8, aqi: 162, aqiLabel: 'मध्यम', condition: 'हल्की धुंध', code: 2 } },
  { id: 'jamshedpur', name: 'जमशेदपुर', englishName: 'Jamshedpur', lat: 22.8046, lon: 86.2029, mock: { temp: 22, feelsLike: 22, humidity: 48, windSpeed: 11, aqi: 89, aqiLabel: 'संतोषजनक', condition: 'हल्की धूप', code: 1 } },
  { id: 'dhanbad', name: 'धनबाद', englishName: 'Dhanbad', lat: 23.7957, lon: 86.4304, mock: { temp: 20, feelsLike: 19, humidity: 55, windSpeed: 10, aqi: 118, aqiLabel: 'मध्यम', condition: 'साफ़ आकाश', code: 1 } },
  { id: 'bokaro', name: 'बोकारो', englishName: 'Bokaro', lat: 23.6693, lon: 86.1511, mock: { temp: 21, feelsLike: 20, humidity: 50, windSpeed: 9, aqi: 96, aqiLabel: 'संतोषजनक', condition: 'साफ़ मौसम', code: 0 } },
  { id: 'lucknow', name: 'लखनऊ', englishName: 'Lucknow', lat: 26.8467, lon: 80.9462, mock: { temp: 17, feelsLike: 15, humidity: 68, windSpeed: 7, aqi: 184, aqiLabel: 'खराब', condition: 'सुबह का कोहरा', code: 45 } },
  { id: 'delhi', name: 'दिल्ली', englishName: 'Delhi', lat: 28.6139, lon: 77.2090, mock: { temp: 15, feelsLike: 13, humidity: 72, windSpeed: 12, aqi: 248, aqiLabel: 'बहुत खराब', condition: 'धुंध व ठंड', code: 45 } },
];

export const MARKET_INDICES_FALLBACK = [
  { id: 'nifty50', symbol: 'NIFTY 50', value: 24186.45, change: 142.30, pct: 0.59, high: 24230.10, low: 24012.80 },
  { id: 'sensex', symbol: 'SENSEX', value: 79842.18, change: 468.75, pct: 0.59, high: 79995.40, low: 79320.55 },
  { id: 'banknifty', symbol: 'BANK NIFTY', value: 51924.60, change: -118.40, pct: -0.23, high: 52180.00, low: 51765.30 },
  { id: 'midcap', symbol: 'NIFTY MIDCAP', value: 56412.85, change: 314.20, pct: 0.56, high: 56520.90, low: 56045.10 },
];

export const BULLION_CITIES = [
  { id: 'ranchi', name: 'रांची', gold24k: 78450, gold24kChange: 320, gold22k: 71910, gold22kChange: 290, silver: 93800, silverChange: -450 },
  { id: 'patna', name: 'पटना', gold24k: 78510, gold24kChange: 340, gold22k: 71965, gold22kChange: 310, silver: 94100, silverChange: -400 },
  { id: 'delhi', name: 'दिल्ली', gold24k: 78680, gold24kChange: 350, gold22k: 72125, gold22kChange: 320, silver: 94500, silverChange: -350 },
  { id: 'mumbai', name: 'मुंबई', gold24k: 78420, gold24kChange: 310, gold22k: 71885, gold22kChange: 280, silver: 93600, silverChange: -500 },
  { id: 'kolkata', name: 'कोलकाता', gold24k: 78460, gold24kChange: 330, gold22k: 71920, gold22kChange: 300, silver: 93950, silverChange: -420 },
];

export const CRICKET_MATCHES_FALLBACK = [
  {
    id: 'ranji-jh-bih',
    series: 'रणजी ट्रॉफी 2026-27 • रांची',
    isLive: true,
    teamA: { code: 'JHA', name: 'झारखंड', score: '312/4', overs: '86.2' },
    teamB: { code: 'BIH', name: 'बिहार', score: 'अभी बैटिंग बाकी', overs: '' },
    crr: '3.61',
    status: 'दिन 1 • स्टंप्स से पहले: कप्तान 118* रन बनाकर क्रीज़ पर डटे',
  },
  {
    id: 'ind-aus-test',
    series: 'बॉर्डर-गावस्कर ट्रॉफी • 4था टेस्ट',
    isLive: true,
    teamA: { code: 'IND', name: 'भारत', score: '278/5', overs: '79.4' },
    teamB: { code: 'AUS', name: 'ऑस्ट्रेलिया', score: '342/10', overs: '94.1' },
    crr: '3.49',
    status: 'भारत अभी 64 रन पीछे • लंच के बाद चौथा सत्र जारी',
  },
  {
    id: 'ipl-preview',
    series: 'टी20 लीग 2027 • अभ्यास मुकाबला',
    isLive: false,
    teamA: { code: 'CSK', name: 'चेन्नई', score: '188/6', overs: '20.0' },
    teamB: { code: 'RCB', name: 'बेंगलुरु', score: '176/8', overs: '20.0' },
    crr: '9.40',
    status: 'परिणाम: चेन्नई ने 12 रन से मुकाबला जीता',
  },
];

export const FII_DII_FALLBACK = {
  dateLabel: '30 दिसंबर 2026 (सत्र समाप्ति)',
  latest: {
    fii: { label: 'FII Net Flow', hindi: 'विदेशी संस्थागत निवेशक (FII)', buy: 12840.5, sell: 11420.2, net: 1420.3 },
    dii: { label: 'DII Net Flow', hindi: 'घरेलू संस्थागत निवेशक (DII)', buy: 10912.8, sell: 8764.4, net: 2148.4 },
  },
  fiveDayHistory: [
    { day: '23 दिसं', fii: -1240, dii: 1860 },
    { day: '24 दिसं', fii: 680, dii: 940 },
    { day: '26 दिसं', fii: -890, dii: 1520 },
    { day: '29 दिसं', fii: 1150, dii: 1380 },
    { day: '30 दिसं', fii: 1420, dii: 2148 },
  ],
  stories: [
    {
      id: 'mkt-story-1',
      title: 'विदेशी निवेशकों की वापसी से निफ्टी 24,180 के पार, आईटी व ऑटो शेयरों में तेज़ी',
      timestamp: '30 दिसंबर 2026 • 16:05 IST',
      image: '/images/editorial/news_industry.jpg',
      slug: 'jamshedpur-electronics-manufacturing-cluster-18000-jobs',
    },
    {
      id: 'mkt-story-2',
      title: 'बजट से पहले इंफ्रास्ट्रक्चर व रेलवे शेयरों पर घरेलू फंड्स का भरोसा कायम',
      timestamp: '30 दिसंबर 2026 • 14:30 IST',
      image: '/images/editorial/hyderabad.jpg',
      slug: 'vande-bharat-sleeper-trains-eastern-india-schedule',
    },
    {
      id: 'mkt-story-3',
      title: 'सोने की चमक बरकरार: रांची सर्राफा बाज़ार में 24 कैरेट भाव ₹78,450 के पार',
      timestamp: '30 दिसंबर 2026 • 12:15 IST',
      image: '/images/editorial/news_highway.jpg',
      slug: 'ranchi-varanasi-economic-corridor-6-lane-approval',
    },
  ],
};
