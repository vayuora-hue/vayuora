/**
 * Vayuora Media — Live Pulse Data Services
 * Weather uses live free Open-Meteo API (no API key required) with graceful fallback.
 * Stock markets, bullion, cricket & FII/DII use clean async wrappers ready for real APIs.
 */

import {
  WEATHER_CITIES,
  MARKET_INDICES_FALLBACK,
  BULLION_CITIES,
  CRICKET_MATCHES_FALLBACK,
  FII_DII_FALLBACK,
} from '../data/liveWidgets';

const WMO_HINDI_MAP = {
  0: 'साफ़ मौसम',
  1: 'हल्की धूप',
  2: 'आंशिक बादल',
  3: 'घने बादल',
  45: 'हल्की धुंध / कोहरा',
  48: 'कोहरा',
  51: 'हल्की बूंदाबांदी',
  61: 'हल्की बारिश',
  63: 'मध्यम बारिश',
  65: 'तेज़ बारिश',
  80: 'बारिश की बौछारें',
  95: 'आंधी-तूफ़ान',
};

function getAqiBadge(aqiValue) {
  if (aqiValue <= 50) return { label: 'अच्छा', color: '#0D5C34', bg: '#E8F3EC' };
  if (aqiValue <= 100) return { label: 'संतोषजनक', color: '#15803D', bg: '#ECFDF5' };
  if (aqiValue <= 200) return { label: 'मध्यम', color: '#B45309', bg: '#FFFBEB' };
  return { label: 'खराब', color: '#EA580C', bg: '#FFF7ED' };
}

/**
 * Checks if Indian equity markets (NSE/BSE) are currently open in IST:
 * Mon–Fri, 9:15 AM to 3:30 PM IST
 */
export function isIndianMarketOpenIST() {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const map = {};
    parts.forEach((p) => {
      map[p.type] = p.value;
    });
    const isWeekday = !['Sat', 'Sun'].includes(map.weekday);
    const totalMinutes = Number(map.hour) * 60 + Number(map.minute);
    const openMinutes = 9 * 60 + 15; // 09:15 IST
    const closeMinutes = 15 * 60 + 30; // 15:30 IST
    return isWeekday && totalMinutes >= openMinutes && totalMinutes <= closeMinutes;
  } catch {
    return false;
  }
}

/**
 * Live Weather via Open-Meteo (free, no API key needed).
 * Falls back gracefully to city mock data when offline or blocked.
 */
export async function fetchWeatherForCity(cityOrCoords) {
  const matchedCity =
    typeof cityOrCoords === 'string'
      ? WEATHER_CITIES.find((c) => c.id === cityOrCoords) || WEATHER_CITIES[0]
      : null;

  const lat = matchedCity ? matchedCity.lat : cityOrCoords.lat;
  const lon = matchedCity ? matchedCity.lon : cityOrCoords.lon;
  const fallbackMock = matchedCity ? matchedCity.mock : WEATHER_CITIES[0].mock;
  const displayName = matchedCity ? matchedCity.name : cityOrCoords.name || 'आपका स्थान';

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=Asia%2FKolkata`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const cur = json.current || {};

    const aqiValue = fallbackMock.aqi;
    const aqiMeta = getAqiBadge(aqiValue);

    return {
      cityName: displayName,
      cityId: matchedCity ? matchedCity.id : 'custom',
      temp: Math.round(cur.temperature_2m ?? fallbackMock.temp),
      feelsLike: Math.round(cur.apparent_temperature ?? fallbackMock.feelsLike),
      humidity: Math.round(cur.relative_humidity_2m ?? fallbackMock.humidity),
      windSpeed: Math.round(cur.wind_speed_10m ?? fallbackMock.windSpeed),
      code: cur.weather_code ?? fallbackMock.code,
      condition: WMO_HINDI_MAP[cur.weather_code] || fallbackMock.condition,
      aqi: aqiValue,
      aqiLabel: aqiMeta.label,
      aqiColor: aqiMeta.color,
      aqiBg: aqiMeta.bg,
      isLive: true,
    };
  } catch {
    const aqiMeta = getAqiBadge(fallbackMock.aqi);
    return {
      cityName: displayName,
      cityId: matchedCity ? matchedCity.id : 'ranchi',
      ...fallbackMock,
      aqiColor: aqiMeta.color,
      aqiBg: aqiMeta.bg,
      isLive: false,
    };
  }
}

/**
 * Market Indices Service — hits /api/markets (Yahoo Finance NSE/BSE live quotes, zero paid API key).
 * Falls back gracefully to verified 31 Dec 2026 closing snapshot when offline / local dev.
 */
export async function fetchMarketIndices() {
  const isOpen = isIndianMarketOpenIST();
  const fallbackTime =
    new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Kolkata',
    }) + ' IST';

  try {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 6000);
    const res = await fetch('/api/markets', { signal: controller.signal });
    clearTimeout(tid);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (Array.isArray(json.indices) && json.indices.length > 0) {
      return {
        isOpen: Boolean(json.isOpen ?? isOpen),
        isLive: Boolean(json.isLive),
        source: json.source || 'Live Feed',
        indices: json.indices,
        extras: json.extras || {},
        updatedAt: json.updatedAt || fallbackTime,
      };
    }
  } catch {
    // Graceful fallback when running locally without Vercel serverless functions
  }

  return {
    isOpen,
    isLive: false,
    source: 'अंतिम बंद भाव (31 दिसं 2026)',
    indices: MARKET_INDICES_FALLBACK,
    extras: {},
    updatedAt: fallbackTime,
  };
}

/**
 * Bullion Rates Service
 * Swap inner body with GoldAPI / Metals-API / IBJA feed.
 */
export async function fetchBullionRates(cityId = 'ranchi') {
  const city = BULLION_CITIES.find((c) => c.id === cityId) || BULLION_CITIES[0];
  return {
    city,
    updatedAt: new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Kolkata',
    }) + ' IST',
    isIndicative: true,
  };
}

/**
 * Live Sports & Cricket Scores Service — hits /api/sports (CricAPI when CRICKET_API_KEY is set).
 * Falls back cleanly to Vayuora Media's verified 1 Jan 2027 Sports Bulletin (never fabricates scores).
 */
export async function fetchLiveCricketScores() {
  const fallbackTime =
    new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Kolkata',
    }) + ' IST';

  try {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 6000);
    const res = await fetch('/api/sports', { signal: controller.signal });
    clearTimeout(tid);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (Array.isArray(json.matches) && json.matches.length > 0) {
      return {
        isLiveFeed: Boolean(json.isLiveFeed),
        source: json.source || 'Vayuora Sports Desk',
        matches: json.matches,
        updatedAt: json.updatedAt || fallbackTime,
      };
    }
  } catch {
    // Graceful fallback when offline / local Vite dev server
  }

  return {
    isLiveFeed: false,
    source: 'Vayuora Sports Bulletin (1 जनवरी 2027)',
    matches: CRICKET_MATCHES_FALLBACK,
    updatedAt: fallbackTime,
  };
}

/**
 * FII / DII Flows Service
 * Swap inner body with NSE FII/DII provisional data endpoint.
 */
export async function fetchFiiDiiData() {
  return FII_DII_FALLBACK;
}
