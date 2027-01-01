/**
 * GET /api/railway (Vercel Serverless Function)
 * Query params: from, to, date, classType, quota
 *
 * Reads process.env.RAILWAY_API_KEY and process.env.RAILWAY_API_HOST
 * (ready for RapidAPI IRCTC / RailwayAPI live hookup).
 * Falls back cleanly to structured Demo/Preview data (isLive: false) when env vars are unset.
 */

function buildFallbackTrains({ from, to, date, classType, quota }) {
  const fromCode = (from || 'RNC').toUpperCase();
  const toCode = (to || 'NDLS').toUpperCase();
  const selectedClass = (classType || '3A').toUpperCase();
  const selectedQuota = (quota || 'GENERAL').toUpperCase();

  // Gentle deterministic-plus-tick seat variation so the 30s auto-refresh loop feels realistic
  const minuteBucket = Math.floor(Date.now() / 30000) % 5;

  const baseTrains = [
    {
      trainNumber: '12439',
      trainName: `${fromCode} – ${toCode} Rajdhani Express`,
      departureTime: '18:25',
      arrivalTime: '10:50',
      duration: '16h 25m',
      runningDays: ['Wed', 'Sat'],
      delayMinutes: 10,
      classes: [
        { type: '3A', status: 'AVAILABLE', label: `AVAILABLE-${22 + minuteBucket}`, fare: 2550 },
        { type: '2A', status: 'RAC', label: `RAC-${6 + (minuteBucket % 3)}`, fare: 3480 },
        { type: '1A', status: 'AVAILABLE', label: 'AVAILABLE-4', fare: 5120 },
      ],
    },
    {
      trainNumber: '20898',
      trainName: `${fromCode} – ${toCode} Vande Bharat Express`,
      departureTime: '05:15',
      arrivalTime: '12:20',
      duration: '7h 05m',
      runningDays: ['Mon', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      delayMinutes: 0,
      classes: [
        { type: 'CC', status: 'AVAILABLE', label: `AVAILABLE-${64 - minuteBucket}`, fare: 1355 },
        { type: 'EC', status: 'AVAILABLE', label: 'AVAILABLE-12', fare: 2430 },
        { type: '2S', status: 'AVAILABLE', label: 'AVAILABLE-42', fare: 620 },
      ],
    },
    {
      trainNumber: '12801',
      trainName: 'Purushottam Superfast Express',
      departureTime: '21:45',
      arrivalTime: '04:00',
      duration: '30h 15m',
      runningDays: ['Daily'],
      delayMinutes: 18,
      classes: [
        { type: 'SL', status: 'WL', label: `WL-${14 + minuteBucket}`, fare: 725 },
        { type: '3E', status: 'RAC', label: 'RAC-11', fare: 1790 },
        { type: '3A', status: 'AVAILABLE', label: `AVAILABLE-${9 + (minuteBucket % 4)}`, fare: 1910 },
        { type: '2A', status: 'WL', label: 'WL-5', fare: 2740 },
        { type: '1A', status: 'REGRET', label: 'REGRET', fare: 4620 },
      ],
    },
    {
      trainNumber: '12365',
      trainName: `${fromCode} – ${toCode} Jan Shatabdi Express`,
      departureTime: '06:00',
      arrivalTime: '13:55',
      duration: '7h 55m',
      runningDays: ['Daily'],
      delayMinutes: 0,
      classes: [
        { type: '2S', status: 'AVAILABLE', label: `AVAILABLE-${96 + minuteBucket}`, fare: 185 },
        { type: 'CC', status: 'AVAILABLE', label: 'AVAILABLE-18', fare: 640 },
      ],
    },
  ];

  // Prioritize trains offering the requested classType while keeping all results visible
  const sorted = baseTrains.sort((a, b) => {
    const aHas = a.classes.some((c) => c.type === selectedClass) ? 0 : 1;
    const bHas = b.classes.some((c) => c.type === selectedClass) ? 0 : 1;
    return aHas - bHas;
  });

  return {
    isLive: false,
    mode: 'demo',
    message:
      'Demo / Preview mode: Set RAILWAY_API_KEY and RAILWAY_API_HOST in Vercel env vars for live IRCTC/RapidAPI seat availability.',
    query: { from: fromCode, to: toCode, date: date || new Date().toISOString().slice(0, 10), classType: selectedClass, quota: selectedQuota },
    updatedAt: new Date().toISOString(),
    trains: sorted,
  };
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const from = String(req.query?.from || 'RNC').trim().toUpperCase().slice(0, 6);
  const to = String(req.query?.to || 'NDLS').trim().toUpperCase().slice(0, 6);
  const date = String(req.query?.date || new Date().toISOString().slice(0, 10)).trim().slice(0, 10);
  const classType = String(req.query?.classType || '3A').trim().toUpperCase().slice(0, 4);
  const quota = String(req.query?.quota || 'GENERAL').trim().toUpperCase().slice(0, 20);

  const apiKey = process.env.RAILWAY_API_KEY;
  const host = process.env.RAILWAY_API_HOST;

  if (!host || !apiKey) {
    return res.status(200).json({
      preview: true,
      reason: 'missing_env',
      ...buildFallbackTrains({ from, to, date, classType, quota }),
    });
  }

  // Strip accidental protocol prefix or trailing slash if user pasted full URL
  const cleanHost = host.replace(/^https?:\/\//i, '').replace(/\/+$/, '');

  // Optional PNR status proxy: GET /api/railway?pnr=2265248473
  const rawPnr = String(req.query?.pnr || '').replace(/\D/g, '');
  if (rawPnr) {
    if (rawPnr.length !== 10) {
      return res.status(400).json({ error: 'PNR must be a 10-digit number.' });
    }
    try {
      const pnrRes = await fetch(`https://${cleanHost}/api/v1/pnr/${encodeURIComponent(rawPnr)}`, {
        headers: {
          'x-api-key': apiKey,
          accept: 'application/json',
        },
        cache: 'no-store',
      });
      const pnrText = await pnrRes.text();
      if (!pnrRes.ok) {
        return res.status(pnrRes.status).json({
          isLive: false,
          error: `Upstream HTTP ${pnrRes.status}`,
        });
      }
      return res.status(200).json({
        isLive: true,
        mode: 'live',
        pnr: rawPnr,
        data: JSON.parse(pnrText),
        updatedAt: new Date().toISOString(),
      });
    } catch {
      return res.status(502).json({ isLive: false, error: 'Unable to fetch PNR status.' });
    }
  }

  try {
    const params = new URLSearchParams({ from, to });
    if (date) params.set('date', date);

    const upstreamUrl = `https://${cleanHost}/api/v1/trains/search?${params.toString()}`;
    const upstreamRes = await fetch(upstreamUrl, {
      headers: {
        'x-api-key': apiKey,
        accept: 'application/json',
      },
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

    if (rawTrains.length === 0) {
      return res.status(200).json({
        isLive: true,
        mode: 'live',
        message: 'No direct trains found for the selected route/date.',
        query: { from, to, date, classType, quota },
        updatedAt: new Date().toISOString(),
        trains: [],
      });
    }

    const normalized = rawTrains.map((t) => {
      const clsList = Array.isArray(t.classes)
        ? t.classes
        : Array.isArray(t.class_type)
        ? t.class_type
        : Array.isArray(t.available_classes)
        ? t.available_classes
        : [classType];

      return {
        trainNumber: String(t.train_number || t.trainNumber || t.number || ''),
        trainName: String(t.train_name || t.trainName || t.name || 'Express Train'),
        departureTime: String(t.from_std || t.departure_time || t.departureTime || t.departure || '--:--'),
        arrivalTime: String(t.to_std || t.arrival_time || t.arrivalTime || t.arrival || '--:--'),
        duration: String(t.duration || t.travel_time || '--'),
        runningDays: Array.isArray(t.run_days)
          ? t.run_days
          : Array.isArray(t.running_days)
          ? t.running_days
          : Array.isArray(t.runningDays)
          ? t.runningDays
          : ['Daily'],
        delayMinutes: Number(t.delay_minutes || t.delayMinutes || 0),
        classes: clsList.map((cls) => {
          if (typeof cls === 'object' && cls !== null) {
            return {
              type: String(cls.type || cls.class || cls.code || classType),
              status: String(cls.status || 'AVAILABLE'),
              label: String(cls.label || cls.status || 'Check IRCTC'),
              fare: cls.fare != null ? Number(cls.fare) : null,
            };
          }
          return {
            type: String(cls),
            status: 'AVAILABLE',
            label: 'Check IRCTC',
            fare: null,
          };
        }),
      };
    });

    return res.status(200).json({
      isLive: true,
      mode: 'live',
      message: 'Connected to live api.irctc.dev feed.',
      query: { from, to, date, classType, quota },
      updatedAt: new Date().toISOString(),
      trains: normalized,
    });
  } catch {
    // Graceful fallback so the UI & 30s refresh loop never crash
    return res.status(200).json({
      preview: true,
      reason: 'upstream_error',
      ...buildFallbackTrains({ from, to, date, classType, quota }),
      message: 'Live API temporarily unreachable — showing fallback preview data.',
    });
  }
}
