/**
 * Vayuora Media — Navigation categories & metadata
 * Ready to swap with WordPress REST API categories endpoint (/wp-json/wp/v2/categories)
 */

export const NAV_CATEGORIES = [
  {
    id: 'home',
    slug: '',
    path: '/',
    label: 'होम',
    shortLabel: 'होम',
    description: 'झारखंड, यूपी व देश-दुनिया की ताज़ा, विश्वसनीय और तथ्यपरक हिंदी खबरें।',
  },
  {
    id: 'local',
    slug: 'local',
    path: '/local',
    label: 'झारखंड / लोकल',
    shortLabel: 'झारखंड',
    description: 'रांची, जमशेदपुर, धनबाद, बोकारो समेत पूरे झारखंड के ताज़ा स्थानीय समाचार।',
  },
  {
    id: 'national',
    slug: 'national',
    path: '/national',
    label: 'नेशनल',
    shortLabel: 'नेशनल',
    description: 'देश के बड़े नीतिगत फैसले, संसद, अर्थव्यवस्था, रेलवे व बुनियादी ढांचे की खबरें।',
  },
  {
    id: 'international',
    slug: 'international',
    path: '/international',
    label: 'इंटरनेशनल',
    shortLabel: 'इंटरनेशनल',
    description: 'विश्व राजनीति, वैश्विक बाज़ार, विज्ञान और कूटनीति के प्रमुख अपडेट।',
  },
  {
    id: 'politics',
    slug: 'politics',
    path: '/politics',
    label: 'राजनीति',
    shortLabel: 'राजनीति',
    description: 'राज्यों की सियासत, विधानसभा सत्र, गठबंधन, नीति और ग्राउंड विश्लेषण।',
  },
  {
    id: 'crime',
    slug: 'crime',
    path: '/crime',
    label: 'क्राइम',
    shortLabel: 'क्राइम',
    description: 'कानून-व्यवस्था, साइबर अपराध, पुलिस कार्रवाई और कोर्ट-कचहरी की रिपोर्ट।',
  },
  {
    id: 'sports',
    slug: 'sports',
    path: '/sports',
    label: 'खेल',
    shortLabel: 'खेल',
    description: 'क्रिकेट, रणजी ट्रॉफी, हॉकी, एथलेटिक्स और झारखंड के उभरते खिलाड़ियों की खबरें।',
  },
  {
    id: 'entertainment',
    slug: 'entertainment',
    path: '/entertainment',
    label: 'मूवीज़ व मनोरंजन',
    shortLabel: 'मनोरंजन',
    description: 'बॉलीवुड, क्षेत्रीय सिनेमा, ओटीटी रिलीज़, फिल्म समीक्षाएं और कला-संस्कृति।',
  },
  {
    id: 'social',
    slug: 'social',
    path: '/social',
    label: 'सोशल व वायरल',
    shortLabel: 'सोशल व वायरल',
    description: 'ट्रेंडिंग वीडियो, डिजिटल पहल, फैक्ट-चेक और जनसरोकार की वायरल कहानियां।',
  },
  {
    id: 'elections',
    slug: 'elections',
    path: '/elections',
    label: 'चुनाव डेटा हब',
    shortLabel: 'चुनाव डेटा हब',
    isSpecial: true,
    description: 'उत्तर प्रदेश 403 विधानसभा सीटों का सत्यापित चुनावी डेटा, विधायक प्रोफ़ाइल व वोट शेयर विश्लेषण।',
  },
  {
    id: 'rashifal',
    slug: 'rashifal',
    path: '/rashifal/2027',
    label: 'राशिफल 2027',
    shortLabel: 'राशिफल 2027',
    isSpecial: true,
    description: 'मेष से मीन तक 2027 वार्षिक वैदिक राशिफल, टैरो कार्ड मार्गदर्शन, ग्रह गोचर व 5 ग्रहण।',
  },
];

export const CATEGORY_MAP = NAV_CATEGORIES.reduce((acc, cat) => {
  if (cat.slug) acc[cat.slug] = cat;
  return acc;
}, {});

export const JHARKHAND_DISTRICTS = [
  { id: 'ranchi', name: 'रांची', code: 'JH-01', temp: '19°C', weather: 'साफ़ मौसम' },
  { id: 'jamshedpur', name: 'जमशेदपुर', code: 'JH-05', temp: '22°C', weather: 'हल्की धूप' },
  { id: 'dhanbad', name: 'धनबाद', code: 'JH-10', temp: '20°C', weather: 'सुहाना मौसम' },
  { id: 'bokaro', name: 'बोकारो', code: 'JH-09', temp: '21°C', weather: 'साफ़ आकाश' },
];
