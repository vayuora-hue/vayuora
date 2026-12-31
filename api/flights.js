/**
 * GET /api/flights (Vercel Serverless Function)
 * Query params: tripType, scope, from, to, depDate, retDate, adults, cabin
 *
 * Reads process.env.FLIGHT_API_KEY and process.env.FLIGHT_API_HOST
 * (ready for RapidAPI / Skyscanner / Aviationstack live integration).
 * Returns structured preview flights (isLive: false) when env vars are unset.
 */

const CABIN_MULTIPLIER = {
  ECONOMY: 1,
  PREMIUM_ECONOMY: 1.55,
  BUSINESS: 2.8,
  FIRST: 4.5,
};

function googleFlightsUrl(from, to, depDate, retDate, tripType) {
  const q =
    tripType === 'roundtrip' && retDate
      ? `Flights from ${from} to ${to} on ${depDate} returning ${retDate}`
      : `Flights from ${from} to ${to} on ${depDate}`;
  return `https://www.google.com/travel/flights?q=${encodeURIComponent(q)}`;
}

function buildFallbackFlights({ tripType, scope, from, to, depDate, retDate, adults, cabin }) {
  const mult = (CABIN_MULTIPLIER[cabin] || 1) * (tripType === 'roundtrip' ? 1.85 : 1) * Math.max(1, Number(adults) || 1);
  const tick = Math.floor(Date.now() / 30000) % 4;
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
      seatsLeft: Math.max(2, 6 - tick),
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
      status: tick === 2 ? 'DELAYED' : 'ON TIME',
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
      seatsLeft: Math.max(2, 5 - tick),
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
      status: tick === 1 ? 'DELAYED' : 'ON TIME',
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
    mode: 'preview',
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
  const from = String(req.query?.from || (scope === 'international' ? 'DEL' : 'IXR')).trim().toUpperCase().slice(0, 4);
  const to = String(req.query?.to || (scope === 'international' ? 'DXB' : 'DEL')).trim().toUpperCase().slice(0, 4);
  const depDate = String(req.query?.depDate || new Date().toISOString().slice(0, 10)).slice(0, 10);
  const retDate = tripType === 'roundtrip' ? String(req.query?.retDate || depDate).slice(0, 10) : '';
  const adults = Math.min(9, Math.max(1, Number(req.query?.adults) || 1));
  const cabin = CABIN_MULTIPLIER[req.query?.cabin] ? req.query.cabin : 'ECONOMY';

  const apiKey = process.env.FLIGHT_API_KEY;
  const apiHost = process.env.FLIGHT_API_HOST;

  if (!apiKey || !apiHost) {
    return res
      .status(200)
      .json(buildFallbackFlights({ tripType, scope, from, to, depDate, retDate, adults, cabin }));
  }

  try {
    // Ready for RapidAPI Skyscanner / Aviationstack live integration
    const url = `https://${apiHost}/flights?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${encodeURIComponent(depDate)}&adults=${adults}&cabin=${encodeURIComponent(cabin)}`;
    const upstream = await fetch(url, {
      headers: {
        'X-RapidAPI-Key': apiKey,
        'X-RapidAPI-Host': apiHost,
      },
    });
    if (!upstream.ok) throw new Error(`Upstream HTTP ${upstream.status}`);
    const json = await upstream.json();
    const raw = Array.isArray(json?.data) ? json.data : [];

    if (raw.length === 0) {
      return res.status(200).json({
        ...buildFallbackFlights({ tripType, scope, from, to, depDate, retDate, adults, cabin }),
        isLive: true,
        mode: 'live',
        flights: [],
      });
    }

    const bookingUrl = googleFlightsUrl(from, to, depDate, retDate, tripType);
    const flights = raw.map((item, idx) => ({
      id: `live-${idx}`,
      airline: String(item.airline || 'Airline'),
      flightNo: String(item.flightNo || item.flight_number || '--'),
      from,
      to,
      depTime: String(item.depTime || '--:--'),
      arrTime: String(item.arrTime || '--:--'),
      duration: String(item.duration || '--'),
      stops: String(item.stops || 'Non-stop'),
      fare: Number(item.fare) || 0,
      seatsLeft: Number(item.seatsLeft) || 9,
      status: item.status === 'DELAYED' ? 'DELAYED' : 'ON TIME',
      bookingUrl: item.bookingUrl || bookingUrl,
    }));

    return res.status(200).json({
      isLive: true,
      mode: 'live',
      message: 'Connected to live flights API.',
      query: { tripType, scope, from, to, depDate, retDate, adults, cabin },
      updatedAt: new Date().toISOString(),
      flights,
    });
  } catch {
    return res.status(200).json({
      ...buildFallbackFlights({ tripType, scope, from, to, depDate, retDate, adults, cabin }),
      message: 'Live flight API temporarily unavailable — showing preview flights.',
    });
  }
}
