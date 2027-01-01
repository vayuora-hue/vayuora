/**
 * GET /api/flights (Vercel Serverless Function)
 * Query params: tripType, scope, from, to, depDate, retDate, adults, cabin, refresh
 *
 * Reads process.env.FLIGHT_API_KEY and process.env.FLIGHT_API_HOST (never hardcoded).
 * Defaults to RapidAPI headers (`X-RapidAPI-Key` / `X-RapidAPI-Host`).
 * Includes a 20-minute server-side cache to protect API quota — fresh upstream
 * calls only run when the cache expires or the user passes `?refresh=1`.
 */

// ---------------------------------------------------------------------------
// Single Swappable Provider Config Block
// Update buildUrl / buildHeaders / extractItems below if switching providers.
// ---------------------------------------------------------------------------
const FLIGHT_PROVIDER_CONFIG = {
  cacheTtlMs: 20 * 60 * 1000, // 20 minutes (quota protection)
  maxCacheEntries: 100,
  requestTimeoutMs: 12000,
  buildUrl: ({ host, from, to, depDate, retDate, tripType, adults, cabin }) => {
    const params = new URLSearchParams({
      from,
      to,
      date: depDate,
      adults: String(adults),
      cabin,
      currency: 'INR',
    });
    if (tripType === 'roundtrip' && retDate) {
      params.set('returnDate', retDate);
    }
    return `https://${host}/flights?${params.toString()}`;
  },
  buildHeaders: ({ apiKey, host }) => ({
    'X-RapidAPI-Key': apiKey,
    'X-RapidAPI-Host': host,
    accept: 'application/json',
  }),
  extractItems: (json) => {
    if (Array.isArray(json)) return json;
    if (Array.isArray(json?.data?.itineraries)) return json.data.itineraries;
    if (Array.isArray(json?.data?.flights)) return json.data.flights;
    if (Array.isArray(json?.data)) return json.data;
    if (Array.isArray(json?.itineraries)) return json.itineraries;
    if (Array.isArray(json?.flights)) return json.flights;
    if (Array.isArray(json?.best_flights)) {
      return [...json.best_flights, ...(Array.isArray(json?.other_flights) ? json.other_flights : [])];
    }
    return [];
  },
};

const flightsCache = new Map();

const CABIN_MULTIPLIER = {
  ECONOMY: 1,
  PREMIUM_ECONOMY: 1.55,
  BUSINESS: 2.8,
  FIRST: 4.5,
};

function sanitizeHost(rawHost) {
  return String(rawHost || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');
}

function googleFlightsUrl(from, to, depDate, retDate, tripType) {
  const q =
    tripType === 'roundtrip' && retDate
      ? `Flights from ${from} to ${to} on ${depDate} returning ${retDate}`
      : `Flights from ${from} to ${to} on ${depDate}`;
  return `https://www.google.com/travel/flights?q=${encodeURIComponent(q)}`;
}

function safeHttpUrl(candidate, fallback) {
  const s = String(candidate || '').trim();
  if (/^https?:\/\//i.test(s)) return s;
  return fallback;
}

function formatTime(val) {
  const s = String(val || '').trim();
  if (!s) return '--:--';
  const hhmm = s.match(/^(\d{1,2}:\d{2})$/);
  if (hhmm) return hhmm[1].padStart(5, '0');
  const isoTime = s.match(/T(\d{2}:\d{2})/);
  if (isoTime) return isoTime[1];
  const spaceTime = s.match(/\s(\d{2}:\d{2})/);
  if (spaceTime) return spaceTime[1];
  return s.slice(0, 8);
}

function formatDuration(rawDuration, minsCandidate) {
  const mins = Number(minsCandidate);
  if (Number.isFinite(mins) && mins > 0) {
    return `${Math.floor(mins / 60)}h ${String(Math.round(mins % 60)).padStart(2, '0')}m`;
  }
  const s = String(rawDuration || '').trim();
  if (!s) return '--';
  if (/^\d+$/.test(s)) {
    const n = Number(s);
    if (n > 0) return `${Math.floor(n / 60)}h ${String(n % 60).padStart(2, '0')}m`;
  }
  return s;
}

function formatStops(item, leg) {
  const raw = item.stops ?? leg?.stopCount ?? item.stopCount;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    if (raw <= 0) return 'Non-stop';
    return raw === 1 ? '1 Stop' : `${raw} Stops`;
  }
  const s = String(raw || '').trim();
  if (!s) return 'Non-stop';
  if (/^0$/.test(s) || /non[\s-]?stop|direct/i.test(s)) return 'Non-stop';
  if (/^\d+$/.test(s)) return s === '1' ? '1 Stop' : `${s} Stops`;
  return s;
}

function parseFare(item) {
  const candidates = [
    item.fare,
    item.price?.raw,
    item.price?.amount,
    item.price?.total,
    item.price,
    item.totalFare,
    item.amount,
  ];
  for (const c of candidates) {
    if (typeof c === 'number' && Number.isFinite(c) && c > 0) return Math.round(c);
    if (typeof c === 'string') {
      const numeric = Number(c.replace(/[^0-9.]/g, ''));
      if (Number.isFinite(numeric) && numeric > 0) return Math.round(numeric);
    }
  }
  return 0;
}

function normalizeStatus(rawStatus) {
  const s = String(rawStatus || '').trim().toUpperCase();
  if (!s) return 'ON TIME';
  if (s.includes('CANCEL')) return 'CANCELLED';
  if (s.includes('DELAY') || s.includes('LATE') || s.includes('DIVERT')) return 'DELAYED';
  return 'ON TIME';
}

function normalizeFlightItem(item, idx, ctx) {
  const leg = Array.isArray(item.legs) && item.legs.length > 0 ? item.legs[0] : null;
  const firstSeg =
    (Array.isArray(leg?.segments) && leg.segments[0]) ||
    (Array.isArray(item.segments) && item.segments[0]) ||
    (Array.isArray(item.flights) && item.flights[0]) ||
    null;

  const airline = String(
    item.airline ||
      item.airlineName ||
      item.carrier ||
      item.carrierName ||
      leg?.carriers?.marketing?.[0]?.name ||
      firstSeg?.airline ||
      firstSeg?.marketingCarrier?.name ||
      'Airline'
  ).trim();

  const flightNo = String(
    item.flightNo ||
      item.flight_number ||
      item.flightNumber ||
      item.number ||
      firstSeg?.flightNumber ||
      firstSeg?.flight_number ||
      '--'
  ).trim();

  const rawSeats =
    item.seatsLeft ?? item.seats_left ?? item.availableSeats ?? item.seatsRemaining ?? null;
  const parsedSeats = rawSeats != null && rawSeats !== '' ? Number(rawSeats) : null;
  const seatsLeft = Number.isFinite(parsedSeats) && parsedSeats > 0 ? Math.floor(parsedSeats) : null;

  const fromCode = String(
    item.from || item.origin || leg?.origin?.displayCode || firstSeg?.departure_airport?.id || ctx.from
  )
    .trim()
    .toUpperCase();
  const toCode = String(
    item.to || item.destination || leg?.destination?.displayCode || firstSeg?.arrival_airport?.id || ctx.to
  )
    .trim()
    .toUpperCase();

  return {
    id: String(item.id || `live-${idx}-${flightNo}`),
    airline,
    flightNo,
    from: fromCode || ctx.from,
    to: toCode || ctx.to,
    depTime: formatTime(
      item.depTime ||
        item.departureTime ||
        item.departure_time ||
        item.departure?.time ||
        leg?.departure ||
        firstSeg?.departure_airport?.time
    ),
    arrTime: formatTime(
      item.arrTime ||
        item.arrivalTime ||
        item.arrival_time ||
        item.arrival?.time ||
        leg?.arrival ||
        firstSeg?.arrival_airport?.time
    ),
    duration: formatDuration(
      item.duration || item.durationStr || item.travel_time,
      item.durationInMinutes ?? item.durationMin ?? item.total_duration ?? leg?.durationInMinutes
    ),
    stops: formatStops(item, leg),
    fare: parseFare(item),
    seatsLeft,
    status: normalizeStatus(item.status || item.flightStatus || item.flight_status),
    bookingUrl: safeHttpUrl(
      item.bookingUrl || item.booking_url || item.deepLink || item.url,
      ctx.bookingUrl
    ),
  };
}

function setBoundedCache(key, payload) {
  if (flightsCache.size >= FLIGHT_PROVIDER_CONFIG.maxCacheEntries) {
    const oldestKey = flightsCache.keys().next().value;
    if (oldestKey) flightsCache.delete(oldestKey);
  }
  flightsCache.set(key, { ts: Date.now(), payload });
}

function buildFallbackFlights({ tripType, scope, from, to, depDate, retDate, adults, cabin }) {
  const mult =
    (CABIN_MULTIPLIER[cabin] || 1) *
    (tripType === 'roundtrip' ? 1.85 : 1) *
    Math.max(1, Number(adults) || 1);
  const bookingUrl = googleFlightsUrl(from, to, depDate, retDate, tripType);

  const domestic = [
    {
      id: 'fl-d1',
      airline: 'IndiGo',
      flightNo: '6E-2134',
      from,
      to,
      depTime: '07:45',
      arrTime: '09:50',
      duration: '2h 05m',
      stops: 'Non-stop',
      fare: Math.round(5420 * mult),
      seatsLeft: 5,
      status: 'ON TIME',
      bookingUrl,
    },
    {
      id: 'fl-d2',
      airline: 'Air India',
      flightNo: 'AI-418',
      from,
      to,
      depTime: '13:15',
      arrTime: '15:25',
      duration: '2h 10m',
      stops: 'Non-stop',
      fare: Math.round(6180 * mult),
      seatsLeft: 4,
      status: 'ON TIME',
      bookingUrl,
    },
    {
      id: 'fl-d3',
      airline: 'Air India Express',
      flightNo: 'IX-1102',
      from,
      to,
      depTime: '18:30',
      arrTime: '22:05',
      duration: '3h 35m',
      stops: '1 Stop',
      fare: Math.round(4890 * mult),
      seatsLeft: 11,
      status: 'ON TIME',
      bookingUrl,
    },
    {
      id: 'fl-d4',
      airline: 'Akasa Air',
      flightNo: 'QP-1427',
      from,
      to,
      depTime: '20:40',
      arrTime: '22:45',
      duration: '2h 05m',
      stops: 'Non-stop',
      fare: Math.round(5640 * mult),
      seatsLeft: 3,
      status: 'DELAYED',
      bookingUrl,
    },
  ];

  const international = [
    {
      id: 'fl-i1',
      airline: 'Emirates',
      flightNo: 'EK-511',
      from,
      to,
      depTime: '04:15',
      arrTime: '06:35',
      duration: '3h 50m',
      stops: 'Non-stop',
      fare: Math.round(18950 * mult),
      seatsLeft: 4,
      status: 'ON TIME',
      bookingUrl,
    },
    {
      id: 'fl-i2',
      airline: 'Air India',
      flightNo: 'AI-995',
      from,
      to,
      depTime: '09:30',
      arrTime: '11:55',
      duration: '3h 55m',
      stops: 'Non-stop',
      fare: Math.round(16420 * mult),
      seatsLeft: 4,
      status: 'ON TIME',
      bookingUrl,
    },
    {
      id: 'fl-i3',
      airline: 'IndiGo',
      flightNo: '6E-1461',
      from,
      to,
      depTime: '16:20',
      arrTime: '21:10',
      duration: '6h 20m',
      stops: '1 Stop',
      fare: Math.round(14280 * mult),
      seatsLeft: 9,
      status: 'ON TIME',
      bookingUrl,
    },
    {
      id: 'fl-i4',
      airline: 'Qatar Airways',
      flightNo: 'QR-579',
      from,
      to,
      depTime: '23:10',
      arrTime: '03:20',
      duration: '6h 40m',
      stops: '1 Stop',
      fare: Math.round(21400 * mult),
      seatsLeft: 3,
      status: 'ON TIME',
      bookingUrl,
    },
  ];

  return {
    isLive: false,
    cached: false,
    mode: 'preview',
    cacheTtlMinutes: Math.round(FLIGHT_PROVIDER_CONFIG.cacheTtlMs / 60000),
    message:
      'Preview Mode: Configure FLIGHT_API_KEY and FLIGHT_API_HOST in Vercel env vars for live airline fares and flight status.',
    query: { tripType, scope, from, to, depDate, retDate, adults, cabin },
    updatedAt: new Date().toISOString(),
    flights: scope === 'international' ? international : domestic,
  };
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const tripType = req.query?.tripType === 'roundtrip' ? 'roundtrip' : 'oneway';
  const scope = req.query?.scope === 'international' ? 'international' : 'domestic';
  const from = String(req.query?.from || (scope === 'international' ? 'DEL' : 'IXR'))
    .trim()
    .toUpperCase()
    .slice(0, 4);
  const to = String(req.query?.to || (scope === 'international' ? 'DXB' : 'DEL'))
    .trim()
    .toUpperCase()
    .slice(0, 4);
  const depDate = String(req.query?.depDate || new Date().toISOString().slice(0, 10)).slice(0, 10);
  const retDate = tripType === 'roundtrip' ? String(req.query?.retDate || depDate).slice(0, 10) : '';
  const adults = Math.min(9, Math.max(1, Number(req.query?.adults) || 1));
  const cabin = CABIN_MULTIPLIER[req.query?.cabin] ? req.query.cabin : 'ECONOMY';
  const forceRefresh = req.query?.refresh === '1';

  const apiKey = process.env.FLIGHT_API_KEY;
  const apiHost = sanitizeHost(process.env.FLIGHT_API_HOST);

  if (!apiKey || !apiHost) {
    return res.status(200).json({
      ...buildFallbackFlights({ tripType, scope, from, to, depDate, retDate, adults, cabin }),
      reason: 'missing_env',
      upstreamStatus: null,
    });
  }

  const cacheKey = `${tripType}|${scope}|${from}|${to}|${depDate}|${retDate}|${adults}|${cabin}`;
  if (!forceRefresh && flightsCache.has(cacheKey)) {
    const entry = flightsCache.get(cacheKey);
    if (Date.now() - entry.ts < FLIGHT_PROVIDER_CONFIG.cacheTtlMs) {
      return res.status(200).json({ ...entry.payload, cached: true });
    }
    flightsCache.delete(cacheKey);
  }

  try {
    const url = FLIGHT_PROVIDER_CONFIG.buildUrl({
      host: apiHost,
      from,
      to,
      depDate,
      retDate,
      tripType,
      adults,
      cabin,
    });
    const upstream = await fetch(url, {
      headers: FLIGHT_PROVIDER_CONFIG.buildHeaders({ apiKey, host: apiHost }),
      cache: 'no-store',
      signal: AbortSignal.timeout(FLIGHT_PROVIDER_CONFIG.requestTimeoutMs),
    });

    if (!upstream.ok) {
      console.error('[api/flights] upstream HTTP error', {
        status: upstream.status,
        host: apiHost,
        from,
        to,
        depDate,
      });
      return res.status(200).json({
        ...buildFallbackFlights({ tripType, scope, from, to, depDate, retDate, adults, cabin }),
        reason: 'upstream_error',
        upstreamStatus: upstream.status,
        message: `Live flight API returned HTTP ${upstream.status} — showing preview flights.`,
      });
    }

    const json = await upstream.json();
    const raw = FLIGHT_PROVIDER_CONFIG.extractItems(json);
    const bookingUrl = googleFlightsUrl(from, to, depDate, retDate, tripType);
    const flights = raw.map((item, idx) =>
      normalizeFlightItem(item, idx, { from, to, bookingUrl })
    );

    const payload = {
      isLive: true,
      cached: false,
      mode: 'live',
      upstreamStatus: upstream.status,
      cacheTtlMinutes: Math.round(FLIGHT_PROVIDER_CONFIG.cacheTtlMs / 60000),
      message: 'Connected to live flights API.',
      query: { tripType, scope, from, to, depDate, retDate, adults, cabin },
      updatedAt: new Date().toISOString(),
      flights,
    };

    setBoundedCache(cacheKey, payload);
    return res.status(200).json(payload);
  } catch (err) {
    console.error('[api/flights] upstream fetch failed', {
      error: err?.message || String(err),
      host: apiHost,
      from,
      to,
      depDate,
    });
    return res.status(200).json({
      ...buildFallbackFlights({ tripType, scope, from, to, depDate, retDate, adults, cabin }),
      reason: 'network_error',
      upstreamStatus: null,
      message: 'Live flight API temporarily unavailable — showing preview flights.',
    });
  }
}
