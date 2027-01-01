/**
 * GET /api/railway (Vercel Serverless Function)
 * Supports:
 *   1. Train search:      GET /api/railway?from=RNC&to=NDLS&date=2027-01-05
 *   2. Seat & fare cards: GET /api/railway?action=seats&trainNo=12877&from=RNC&to=NDLS&date=2027-01-05
 *   3. PNR lookup:        GET /api/railway?pnr=2265248473
 *
 * Uses process.env.RAILWAY_API_HOST (api.irctc.dev) & process.env.RAILWAY_API_KEY
 * with header `x-api-key`. Includes a 10-minute server-side in-memory cache for
 * seat & fare responses so 30s UI refresh never burns API credits.
 */

const SEATS_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const SEARCH_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const seatsCache = new Map();
const searchCache = new Map();

const CLASS_ORDER = ['SL', '3E', '3A', '2A', '1A', 'CC', 'EC', '2S', 'FC'];

function formatDuration(t) {
  if (typeof t.durationMin === 'number' && t.durationMin > 0) {
    const h = Math.floor(t.durationMin / 60);
    const m = t.durationMin % 60;
    return `${h}h ${String(m).padStart(2, '0')}m`;
  }
  const raw = String(t.durationStr || t.duration || t.travel_time || '').trim();
  if (/^\d{1,2}:\d{2}$/.test(raw)) {
    const [hh, mm] = raw.split(':');
    return `${Number(hh)}h ${mm}m`;
  }
  if (raw && raw !== '--') return raw;
  // Fallback: compute from departure/arrival + day offsets
  const dep = String(t.departure || t.from_std || '').trim();
  const arr = String(t.arrival || t.to_std || '').trim();
  if (/^\d{2}:\d{2}$/.test(dep) && /^\d{2}:\d{2}$/.test(arr)) {
    const [dh, dm] = dep.split(':').map(Number);
    const [ah, am] = arr.split(':').map(Number);
    let diff = ah * 60 + am - (dh * 60 + dm);
    const offset = Number(t.toStationDayOffset || 0) - Number(t.fromStationDayOffset || 0);
    if (offset > 0) diff += offset * 1440;
    else if (diff <= 0) diff += 1440;
    if (diff > 0) return `${Math.floor(diff / 60)}h ${String(diff % 60).padStart(2, '0')}m`;
  }
  return '--';
}

function toDDMMYYYY(isoDate) {
  const s = String(isoDate || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split('-');
    return `${d}-${m}-${y}`;
  }
  return s;
}

function classifySeatStatus(rawStatus = '', rawType = '', reason = null) {
  const s = String(rawStatus || '').trim();
  const upper = s.toUpperCase();
  const t = String(rawType || '').toUpperCase();

  if (!s || upper.includes('NOT AVAILABLE') || upper.includes('REGRET') || upper.includes('TRAIN DEPARTED') || upper.includes('CHART PREPARED') || upper.includes('CANCEL')) {
    return {
      statusType: 'NA',
      displayStatus: s || 'Not Available',
      subtext: reason || 'No more booking',
    };
  }
  if (t.includes('AVAILABLE') || upper.includes('AVAILABLE') || upper.startsWith('AVL') || upper.includes('CURR_AVBL')) {
    const cleaned = s
      .replace(/^(?:AVAILABLE|AVL)[\s-]*0*(\d+)/i, 'AVAILABLE-$1')
      .replace(/^AVL[\s-]*/i, 'AVAILABLE-');
    return {
      statusType: 'AVL',
      displayStatus: cleaned,
      subtext: 'कन्फर्म सीट उपलब्ध',
    };
  }
  if (t.includes('RAC') || upper.includes('RAC')) {
    return {
      statusType: 'RAC',
      displayStatus: s,
      subtext: 'उच्च कन्फर्मेशन संभावना',
    };
  }
  if (t.includes('WAIT') || upper.includes('WL')) {
    const nums = s.match(/WL\s*(\d+)/i);
    const wlNum = nums ? Number(nums[1]) : 99;
    let subtext = 'कम कन्फर्मेशन संभावना';
    if (wlNum <= 10) subtext = 'अच्छी कन्फर्मेशन संभावना';
    else if (wlNum <= 30) subtext = 'मध्यम कन्फर्मेशन संभावना';
    return {
      statusType: 'WL',
      displayStatus: s,
      subtext,
    };
  }
  return {
    statusType: 'NA',
    displayStatus: s,
    subtext: reason || 'IRCTC पर जांचें',
  };
}

function buildFallbackSeatCards(trainNo, date) {
  const nowIso = new Date().toISOString();
  const cards = [
    { classCode: 'SL', className: 'Sleeper', quota: 'GN', quotaLabel: 'General', fare: 615, status: 'WL-14', statusType: 'WL', subtext: 'मध्यम कन्फर्मेशन संभावना', updatedAt: nowIso },
    { classCode: '3E', className: 'AC 3 Economy', quota: 'GN', quotaLabel: 'General', fare: 1480, status: 'RAC-6', statusType: 'RAC', subtext: 'उच्च कन्फर्मेशन संभावना', updatedAt: nowIso },
    { classCode: '3A', className: 'Third AC', quota: 'GN', quotaLabel: 'General', fare: 1625, status: 'AVAILABLE-22', statusType: 'AVL', subtext: 'कन्फर्म सीट उपलब्ध', updatedAt: nowIso },
    { classCode: '2A', className: 'Second AC', quota: 'GN', quotaLabel: 'General', fare: 2340, status: 'AVAILABLE-8', statusType: 'AVL', subtext: 'कन्फर्म सीट उपलब्ध', updatedAt: nowIso },
    { classCode: '1A', className: 'First AC', quota: 'GN', quotaLabel: 'General', fare: 3920, status: 'Not Available', statusType: 'NA', subtext: 'No more booking', updatedAt: nowIso },
    { classCode: 'SL', className: 'Sleeper', quota: 'TQ', quotaLabel: 'Tatkal', fare: 815, status: 'WL-10', statusType: 'WL', subtext: 'अच्छी कन्फर्मेशन संभावना', updatedAt: nowIso },
    { classCode: '3A', className: 'Third AC', quota: 'TQ', quotaLabel: 'Tatkal', fare: 2045, status: 'AVAILABLE-12', statusType: 'AVL', subtext: 'कन्फर्म सीट उपलब्ध', updatedAt: nowIso },
    { classCode: '2A', className: 'Second AC', quota: 'TQ', quotaLabel: 'Tatkal', fare: 2865, status: 'RAC-3', statusType: 'RAC', subtext: 'उच्च कन्फर्मेशन संभावना', updatedAt: nowIso },
  ];
  return {
    isLive: false,
    cached: false,
    preview: true,
    reason: 'missing_env',
    trainNumber: trainNo,
    date,
    updatedAt: nowIso,
    cards,
  };
}

function buildFallbackTrains({ from, to, date, classType, quota }) {
  const fromCode = (from || 'RNC').toUpperCase();
  const toCode = (to || 'NDLS').toUpperCase();
  const selectedClass = (classType || '3A').toUpperCase();
  const selectedQuota = (quota || 'GN').toUpperCase();

  const baseTrains = [
    {
      trainNumber: '12439',
      trainName: `${fromCode} – ${toCode} Rajdhani Express`,
      trainType: 'RAJDHANI',
      fromStation: fromCode,
      toStation: toCode,
      departureTime: '18:25',
      arrivalTime: '10:50',
      dayOffset: 1,
      duration: '16h 25m',
      distance: '1342',
      halts: 12,
      runningDays: ['Wed', 'Sat'],
      estimatedFare: 2550,
      classes: ['3A', '2A', '1A'],
    },
    {
      trainNumber: '12877',
      trainName: 'NDLS GARIB RATH',
      trainType: 'GARIB_RATH',
      fromStation: fromCode,
      toStation: toCode,
      departureTime: '16:25',
      arrivalTime: '11:10',
      dayOffset: 1,
      duration: '18h 45m',
      distance: '1342',
      halts: 15,
      runningDays: ['Mon', 'Tue', 'Fri'],
      estimatedFare: 1135,
      classes: ['3A'],
    },
    {
      trainNumber: '12801',
      trainName: 'Purushottam Superfast Express',
      trainType: 'SUPERFAST',
      fromStation: fromCode,
      toStation: toCode,
      departureTime: '21:45',
      arrivalTime: '04:00',
      dayOffset: 2,
      duration: '30h 15m',
      distance: '1495',
      halts: 28,
      runningDays: ['Daily'],
      estimatedFare: 725,
      classes: ['SL', '3E', '3A', '2A', '1A'],
    },
  ];

  return {
    isLive: false,
    mode: 'demo',
    message:
      'Demo / Preview mode: Set RAILWAY_API_KEY and RAILWAY_API_HOST in Vercel env vars for live api.irctc.dev data.',
    query: { from: fromCode, to: toCode, date: date || new Date().toISOString().slice(0, 10), classType: selectedClass, quota: selectedQuota },
    updatedAt: new Date().toISOString(),
    trains: baseTrains,
  };
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const action = String(req.query?.action || '').trim().toLowerCase();
  const from = String(req.query?.from || 'RNC').trim().toUpperCase().slice(0, 6);
  const to = String(req.query?.to || 'NDLS').trim().toUpperCase().slice(0, 6);
  const date = String(req.query?.date || new Date().toISOString().slice(0, 10)).trim().slice(0, 10);
  const classType = String(req.query?.classType || '3A').trim().toUpperCase().slice(0, 4);
  const quota = String(req.query?.quota || 'GN').trim().toUpperCase().slice(0, 20);
  const forceRefresh = req.query?.refresh === '1';

  const apiKey = process.env.RAILWAY_API_KEY;
  const host = process.env.RAILWAY_API_HOST;

  if (!host || !apiKey) {
    if (action === 'seats') {
      const trainNo = String(req.query?.trainNo || '').replace(/\D/g, '');
      return res.status(200).json(buildFallbackSeatCards(trainNo || '12877', date));
    }
    return res.status(200).json({
      preview: true,
      reason: 'missing_env',
      ...buildFallbackTrains({ from, to, date, classType, quota }),
    });
  }

  const cleanHost = host.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const apiHeaders = {
    'x-api-key': apiKey,
    accept: 'application/json',
  };

  // --- 1) Live PNR Lookup: GET /api/railway?pnr=2265248473 ---
  const rawPnr = String(req.query?.pnr || '').replace(/\D/g, '');
  if (rawPnr) {
    if (rawPnr.length !== 10) {
      return res.status(400).json({ error: 'PNR must be a 10-digit number.' });
    }
    try {
      const pnrRes = await fetch(`https://${cleanHost}/api/v1/pnr/${encodeURIComponent(rawPnr)}`, {
        headers: apiHeaders,
        cache: 'no-store',
      });
      if (!pnrRes.ok) {
        return res.status(pnrRes.status).json({ isLive: false, error: `Upstream HTTP ${pnrRes.status}` });
      }
      return res.status(200).json({
        isLive: true,
        mode: 'live',
        pnr: rawPnr,
        data: await pnrRes.json(),
        updatedAt: new Date().toISOString(),
      });
    } catch {
      return res.status(502).json({ isLive: false, error: 'Unable to fetch PNR status.' });
    }
  }

  // --- 2) Live Seat Availability & Fares (GN + TQ) with 10-minute server cache ---
  if (action === 'seats') {
    const trainNo = String(req.query?.trainNo || '').replace(/\D/g, '').slice(0, 6);
    if (!trainNo) {
      return res.status(400).json({ error: 'Missing or invalid trainNo' });
    }

    const cacheKey = `${trainNo}|${from}|${to}|${date}`;
    if (!forceRefresh && seatsCache.has(cacheKey)) {
      const entry = seatsCache.get(cacheKey);
      if (Date.now() - entry.ts < SEATS_CACHE_TTL_MS) {
        return res.status(200).json({ ...entry.payload, cached: true });
      }
      seatsCache.delete(cacheKey);
    }

    try {
      // First fetch GN & TQ fares in parallel to discover all real classes & fares
      const [gnFareRes, tqFareRes] = await Promise.allSettled([
        fetch(`https://${cleanHost}/api/v1/trains/${trainNo}/fare?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&class=all&quota=GN`, {
          headers: apiHeaders,
          cache: 'no-store',
        }),
        fetch(`https://${cleanHost}/api/v1/trains/${trainNo}/fare?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&class=all&quota=TQ`, {
          headers: apiHeaders,
          cache: 'no-store',
        }),
      ]);

      const gnFareJson = gnFareRes.status === 'fulfilled' && gnFareRes.value.ok ? await gnFareRes.value.json() : null;
      const tqFareJson = tqFareRes.status === 'fulfilled' && tqFareRes.value.ok ? await tqFareRes.value.json() : null;

      const gnFares = new Map();
      const classNames = new Map();
      for (const f of gnFareJson?.fares || []) {
        const code = String(f.class || '').toUpperCase();
        if (!code) continue;
        gnFares.set(code, Number(f.totalFare || f.fare || 0));
        if (f.className) classNames.set(code, String(f.className));
      }

      const tqFares = new Map();
      for (const f of tqFareJson?.fares || []) {
        const code = String(f.class || '').toUpperCase();
        if (!code) continue;
        tqFares.set(code, Number(f.totalFare || f.fare || 0));
        if (f.className && !classNames.has(code)) classNames.set(code, String(f.className));
      }

      // Discover supported classes ordered SL, 3E, 3A, 2A, 1A, CC, EC, 2S...
      const availClassesSet = new Set([
        ...gnFares.keys(),
        ...(gnFareJson?.availableClasses || []).map((c) => String(c.code || c).toUpperCase()),
      ]);
      const classesToQuery = [...availClassesSet].sort((a, b) => {
        const ai = CLASS_ORDER.indexOf(a);
        const bi = CLASS_ORDER.indexOf(b);
        return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      });

      const supportsTatkal =
        (gnFareJson?.availableQuotas || []).some((q) => String(q.code || q).toUpperCase() === 'TQ') ||
        tqFares.size > 0;

      // Build GN + TQ availability requests (skip 1A for Tatkal since Indian Railways has no 1A TQ)
      const ddmmyyyy = toDDMMYYYY(date);
      const requests = [];
      for (const cls of classesToQuery) {
        requests.push({ classCode: cls, quota: 'GN', fare: gnFares.get(cls) || 0 });
      }
      if (supportsTatkal) {
        for (const cls of classesToQuery) {
          if (cls === '1A') continue;
          if (tqFares.size > 0 && !tqFares.has(cls)) continue;
          requests.push({ classCode: cls, quota: 'TQ', fare: tqFares.get(cls) || 0 });
        }
      }

      const availResults = await Promise.allSettled(
        requests.map((r) =>
          fetch(
            `https://${cleanHost}/api/v1/trains/${trainNo}/availability?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${encodeURIComponent(ddmmyyyy)}&class=${encodeURIComponent(r.classCode)}&quota=${encodeURIComponent(r.quota)}`,
            { headers: apiHeaders, cache: 'no-store' }
          ).then(async (resp) => ({ req: r, ok: resp.ok, json: resp.ok ? await resp.json() : null }))
        )
      );

      const nowIso = new Date().toISOString();
      const cards = [];

      for (const item of availResults) {
        if (item.status !== 'fulfilled') continue;
        const { req: r, json } = item.value;
        const rows = Array.isArray(json?.availability) ? json.availability : [];
        // Prefer exact matching YYYY-MM-DD date, else first entry returned
        const match = rows.find((row) => String(row.date || '').startsWith(date)) || rows[0] || null;
        const classified = classifySeatStatus(match?.status || '', match?.type || '', match?.reason || null);

        cards.push({
          classCode: r.classCode,
          className: classNames.get(r.classCode) || r.classCode,
          quota: r.quota,
          quotaLabel: r.quota === 'TQ' ? 'Tatkal' : 'General',
          fare: r.fare || 0,
          status: classified.displayStatus,
          statusType: classified.statusType,
          subtext: classified.subtext,
          date: match?.date || date,
          updatedAt: nowIso,
        });
      }

      const payload = {
        isLive: true,
        cached: false,
        trainNumber: trainNo,
        trainName: gnFareJson?.trainName || tqFareJson?.trainName || '',
        from,
        to,
        date,
        updatedAt: nowIso,
        cards,
      };
      if (cards.length > 0) {
        seatsCache.set(cacheKey, { ts: Date.now(), payload });
      }
      return res.status(200).json(payload);
    } catch {
      return res.status(502).json({
        isLive: false,
        error: 'Unable to fetch live seat availability & fares right now.',
        cards: [],
      });
    }
  }

  // --- 3) Live Train Search: GET /api/v1/trains/search?from=...&to=...&date=... ---
  const searchKey = `${from}|${to}|${date}`;
  if (!forceRefresh && searchCache.has(searchKey)) {
    const entry = searchCache.get(searchKey);
    if (Date.now() - entry.ts < SEARCH_CACHE_TTL_MS) {
      return res.status(200).json({ ...entry.payload, cached: true });
    }
    searchCache.delete(searchKey);
  }

  try {
    const params = new URLSearchParams({ from, to });
    if (date) params.set('date', date);

    const upstreamUrl = `https://${cleanHost}/api/v1/trains/search?${params.toString()}`;
    const upstreamRes = await fetch(upstreamUrl, {
      headers: apiHeaders,
      cache: 'no-store',
    });

    if (!upstreamRes.ok) {
      throw new Error(`Upstream HTTP ${upstreamRes.status}`);
    }

    const upstreamJson = await upstreamRes.json();
    const rawTrains = Array.isArray(upstreamJson?.data?.trains)
      ? upstreamJson.data.trains
      : Array.isArray(upstreamJson?.data)
      ? upstreamJson.data
      : Array.isArray(upstreamJson?.trains)
      ? upstreamJson.trains
      : [];

    const normalized = rawTrains.map((t) => ({
      trainNumber: String(t.trainNo || t.train_number || t.trainNumber || t.number || ''),
      trainName: String(t.trainName || t.train_name || t.name || 'Express Train'),
      trainType: String(t.trainType || ''),
      fromStation: String(t.fromStation || from),
      toStation: String(t.toStation || to),
      fromStationName: String(t.fromStationName || ''),
      toStationName: String(t.toStationName || ''),
      departureTime: String(t.departure || t.from_std || t.departureTime || '--:--'),
      arrivalTime: String(t.arrival || t.to_std || t.arrivalTime || '--:--'),
      dayOffset: Math.max(0, Number(t.toStationDayOffset || 0) - Number(t.fromStationDayOffset || 0)),
      duration: formatDuration(t),
      distance: String(t.distance || ''),
      halts: t.halts != null ? Number(t.halts) : null,
      runningDays: Array.isArray(t.runningDays)
        ? t.runningDays
        : Array.isArray(t.run_days)
        ? t.run_days
        : ['Daily'],
      estimatedFare: Number(t.estimatedFare || 0),
      classes: Array.isArray(t.classes) ? t.classes : [],
    }));

    const payload = {
      isLive: true,
      mode: 'live',
      cached: false,
      message: 'Connected to live api.irctc.dev feed.',
      query: { from, to, date, classType, quota },
      updatedAt: new Date().toISOString(),
      trains: normalized,
    };
    searchCache.set(searchKey, { ts: Date.now(), payload });
    return res.status(200).json(payload);
  } catch {
    return res.status(200).json({
      preview: true,
      reason: 'upstream_error',
      ...buildFallbackTrains({ from, to, date, classType, quota }),
      message: 'Live API temporarily unreachable — showing fallback preview data.',
    });
  }
}
