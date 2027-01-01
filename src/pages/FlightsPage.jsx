import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Plane, ArrowLeftRight, ExternalLink } from 'lucide-react';
import {
  DOMESTIC_AIRPORTS,
  INTERNATIONAL_AIRPORTS,
  CABIN_CLASSES,
} from '../data/airportsList';
import { usePageMeta } from '../utils/seo';

function buildClientFallback({ tripType, scope, from, to, depDate, retDate, adults, cabin }) {
  const cabinMult =
    cabin === 'FIRST' ? 4.5 : cabin === 'BUSINESS' ? 2.8 : cabin === 'PREMIUM_ECONOMY' ? 1.55 : 1;
  const mult = cabinMult * (tripType === 'roundtrip' ? 1.85 : 1) * Math.max(1, Number(adults) || 1);
  const tick = Math.floor(Date.now() / 30000) % 4;
  const bookingUrl = `https://www.google.com/travel/flights?q=${encodeURIComponent(
    tripType === 'roundtrip' && retDate
      ? `Flights from ${from} to ${to} on ${depDate} returning ${retDate}`
      : `Flights from ${from} to ${to} on ${depDate}`
  )}`;

  const domestic = [
    { id: 'd1', airline: 'IndiGo', flightNo: '6E-2134', depTime: '07:45', arrTime: '09:50', duration: '2h 05m', stops: 'Non-stop', fare: Math.round(5420 * mult), seatsLeft: Math.max(2, 6 - tick), status: 'ON TIME', bookingUrl },
    { id: 'd2', airline: 'Air India', flightNo: 'AI-418', depTime: '13:15', arrTime: '15:25', duration: '2h 10m', stops: 'Non-stop', fare: Math.round(6180 * mult), seatsLeft: 4, status: tick === 2 ? 'DELAYED' : 'ON TIME', bookingUrl },
    { id: 'd3', airline: 'Air India Express', flightNo: 'IX-1102', depTime: '18:30', arrTime: '22:05', duration: '3h 35m', stops: '1 Stop', fare: Math.round(4890 * mult), seatsLeft: 11, status: 'ON TIME', bookingUrl },
    { id: 'd4', airline: 'Akasa Air', flightNo: 'QP-1427', depTime: '20:40', arrTime: '22:45', duration: '2h 05m', stops: 'Non-stop', fare: Math.round(5640 * mult), seatsLeft: 3, status: 'DELAYED', bookingUrl },
  ];

  const international = [
    { id: 'i1', airline: 'Emirates', flightNo: 'EK-511', depTime: '04:15', arrTime: '06:35', duration: '3h 50m', stops: 'Non-stop', fare: Math.round(18950 * mult), seatsLeft: Math.max(2, 5 - tick), status: 'ON TIME', bookingUrl },
    { id: 'i2', airline: 'Air India', flightNo: 'AI-995', depTime: '09:30', arrTime: '11:55', duration: '3h 55m', stops: 'Non-stop', fare: Math.round(16420 * mult), seatsLeft: 4, status: 'ON TIME', bookingUrl },
    { id: 'i3', airline: 'IndiGo', flightNo: '6E-1461', depTime: '16:20', arrTime: '21:10', duration: '6h 20m', stops: '1 Stop', fare: Math.round(14280 * mult), seatsLeft: 9, status: tick === 1 ? 'DELAYED' : 'ON TIME', bookingUrl },
    { id: 'i4', airline: 'Qatar Airways', flightNo: 'QR-579', depTime: '23:10', arrTime: '03:20', duration: '6h 40m', stops: '1 Stop', fare: Math.round(21400 * mult), seatsLeft: 3, status: 'ON TIME', bookingUrl },
  ];

  return {
    isLive: false,
    flights: scope === 'international' ? international : domestic,
    updatedAt: new Date().toISOString(),
  };
}

export default function FlightsPage() {
  const today = new Date().toISOString().split('T')[0];

  usePageMeta({
    title: 'फ्लाइट खोज व लाइव स्टेटस (घरेलू + अंतर्राष्ट्रीय)',
    description:
      'रांची (IXR), दिल्ली (DEL), मुंबई (BOM), दुबई (DXB), सिंगापुर (SIN), लंदन (LHR) समेत घरेलू व अंतर्राष्ट्रीय उड़ानों की खोज, लाइव किराया और स्मार्ट कैश।',
    canonicalPath: '/flights',
  });

  const [scope, setScope] = useState('domestic'); // domestic | international
  const [tripType, setTripType] = useState('oneway'); // oneway | roundtrip
  const [from, setFrom] = useState('IXR');
  const [to, setTo] = useState('DEL');
  const [depDate, setDepDate] = useState(today);
  const [retDate, setRetDate] = useState(today);
  const [adults, setAdults] = useState(1);
  const [cabin, setCabin] = useState('ECONOMY');

  const [flights, setFlights] = useState([]);
  const [isLive, setIsLive] = useState(false);
  const [isCached, setIsCached] = useState(false);
  const [previewInfo, setPreviewInfo] = useState({ reason: null, upstreamStatus: null });
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  const fetchFlights = useCallback(
    async (overrides = {}) => {
      const payload = {
        tripType: overrides.tripType ?? tripType,
        scope: overrides.scope ?? scope,
        from: overrides.from ?? from,
        to: overrides.to ?? to,
        depDate: overrides.depDate ?? depDate,
        retDate: overrides.retDate ?? retDate,
        adults: overrides.adults ?? adults,
        cabin: overrides.cabin ?? cabin,
      };
      const forceRefresh = Boolean(overrides.refresh);
      setLoading(true);
      try {
        const params = new URLSearchParams(payload);
        if (forceRefresh) params.set('refresh', '1');
        const res = await fetch(`/api/flights?${params.toString()}`);
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          throw new Error('Preview mode');
        }
        const data = await res.json();
        setFlights(Array.isArray(data.flights) ? data.flights : []);
        setIsLive(Boolean(data.isLive));
        setIsCached(Boolean(data.cached));
        setPreviewInfo({
          reason: data.reason || null,
          upstreamStatus: data.upstreamStatus ?? null,
        });
        setLastUpdated(new Date(data.updatedAt || Date.now()).toLocaleTimeString('hi-IN'));
      } catch {
        const fb = buildClientFallback(payload);
        setFlights(fb.flights);
        setIsLive(false);
        setIsCached(false);
        setPreviewInfo({ reason: 'network_error', upstreamStatus: null });
        setLastUpdated(new Date().toLocaleTimeString('hi-IN'));
      } finally {
        setHasSearched(true);
        setLoading(false);
      }
    },
    [tripType, scope, from, to, depDate, retDate, adults, cabin]
  );

  // Initial load (uses 20-min server-side cache; no 30s auto-refresh to protect API quota)
  useEffect(() => {
    fetchFlights({ refresh: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScopeChange = (nextScope) => {
    setScope(nextScope);
    const nextFrom = nextScope === 'international' ? 'DEL' : 'IXR';
    const nextTo = nextScope === 'international' ? 'DXB' : 'DEL';
    setFrom(nextFrom);
    setTo(nextTo);
    fetchFlights({ scope: nextScope, from: nextFrom, to: nextTo, refresh: false });
  };

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
  };

  const renderAirportOptions = () => (
    <>
      <optgroup label="घरेलू एयरपोर्ट (Domestic - India)">
        {DOMESTIC_AIRPORTS.map((a) => (
          <option key={a.code} value={a.code}>
            {a.code} — {a.cityHi} ({a.nameEn})
          </option>
        ))}
      </optgroup>
      <optgroup label="अंतर्राष्ट्रीय एयरपोर्ट (International)">
        {INTERNATIONAL_AIRPORTS.map((a) => (
          <option key={a.code} value={a.code}>
            {a.code} — {a.cityHi}, {a.country} ({a.nameEn})
          </option>
        ))}
      </optgroup>
    </>
  );

  return (
    <div className="min-h-screen bg-brand-surface text-[#111827] pb-12">
      {/* Brand Header Banner */}
      <div className="bg-[#0D5C34] text-white py-6 px-4 shadow-md">
        <div className="max-w-6xl mx-auto">
          <nav aria-label="ब्रेडक्रम्ब" className="flex items-center gap-1.5 text-xs text-green-100/90 mb-2">
            <Link to="/" className="hover:underline">होम</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-bold text-white">फ्लाइट (Flights)</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2">
                <Plane className="w-7 h-7 shrink-0" />
                फ्लाइट खोज व लाइव स्टेटस (घरेलू + अंतर्राष्ट्रीय)
              </h1>
              <p className="text-sm text-green-100 mt-1">
                IXR (रांची), DEL, BOM, DXB, SIN, LHR समेत प्रमुख उड़ानें — 20-मिनट स्मार्ट कैश व लाइव किराया।
              </p>
            </div>
            <span
              className={`inline-flex items-center self-start md:self-auto px-3 py-1 rounded-full text-xs font-extrabold ${
                isLive ? 'bg-green-500 text-white' : 'bg-amber-400 text-[#111827]'
              }`}
            >
              {isLive ? '● LIVE API CONNECTED' : '● PREVIEW MODE'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 -mt-4 space-y-5">
        {/* Search Card */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-5 space-y-4">
          {/* Trip Scope Tabs + One-way / Round-trip */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-100">
            <div className="inline-flex rounded-lg bg-brand-surface p-1 gap-1">
              <button
                type="button"
                onClick={() => handleScopeChange('domestic')}
                className={`px-4 py-1.5 rounded-md text-xs sm:text-sm font-bold transition ${
                  scope === 'domestic'
                    ? 'bg-[#0D5C34] text-white shadow-sm'
                    : 'text-gray-700 hover:text-[#0D5C34]'
                }`}
              >
                घरेलू (Domestic)
              </button>
              <button
                type="button"
                onClick={() => handleScopeChange('international')}
                className={`px-4 py-1.5 rounded-md text-xs sm:text-sm font-bold transition ${
                  scope === 'international'
                    ? 'bg-[#0D5C34] text-white shadow-sm'
                    : 'text-gray-700 hover:text-[#0D5C34]'
                }`}
              >
                अंतर्राष्ट्रीय (International)
              </button>
            </div>

            <div className="flex items-center gap-4 text-sm font-semibold">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="tripType"
                  value="oneway"
                  checked={tripType === 'oneway'}
                  onChange={() => setTripType('oneway')}
                  className="accent-[#0D5C34]"
                />
                One-way (एकतरफ़ा)
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="tripType"
                  value="roundtrip"
                  checked={tripType === 'roundtrip'}
                  onChange={() => setTripType('roundtrip')}
                  className="accent-[#0D5C34]"
                />
                Round-trip (आना-जाना)
              </label>
            </div>
          </div>

          {/* Airports + Swap */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-5">
              <label className="block text-xs font-bold text-gray-600 mb-1">
                कहाँ से (From)
              </label>
              <select
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-[#0D5C34] outline-none"
              >
                {renderAirportOptions()}
              </select>
            </div>

            <div className="md:col-span-2 flex justify-center">
              <button
                type="button"
                onClick={handleSwap}
                title="Swap Airports"
                className="w-full md:w-11 h-10 rounded-lg border border-gray-300 hover:bg-gray-100 font-bold text-[#0D5C34] inline-flex items-center justify-center transition"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
            </div>

            <div className="md:col-span-5">
              <label className="block text-xs font-bold text-gray-600 mb-1">
                कहाँ तक (To)
              </label>
              <select
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-[#0D5C34] outline-none"
              >
                {renderAirportOptions()}
              </select>
            </div>
          </div>

          {/* Dates, Passengers, Cabin, Search Button */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                प्रस्थान तिथि (Departure)
              </label>
              <input
                type="date"
                value={depDate}
                min={today}
                onChange={(e) => setDepDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#0D5C34]"
              />
            </div>

            {tripType === 'roundtrip' && (
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">
                  वापसी तिथि (Return)
                </label>
                <input
                  type="date"
                  value={retDate}
                  min={depDate}
                  onChange={(e) => setRetDate(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[#0D5C34]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                यात्री (Passengers)
              </label>
              <select
                value={adults}
                onChange={(e) => setAdults(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm font-semibold outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <option key={n} value={n}>
                    {n} यात्री
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1">
                केबिन क्लास (Cabin)
              </label>
              <select
                value={cabin}
                onChange={(e) => setCabin(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm font-semibold outline-none"
              >
                {CABIN_CLASSES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => fetchFlights({ refresh: true })}
              disabled={loading}
              className={`h-[42px] px-5 rounded-lg bg-[#0D5C34] hover:bg-[#094728] text-white font-bold text-sm transition disabled:opacity-60 ${
                tripType === 'oneway' ? 'lg:col-span-2' : ''
              }`}
            >
              {loading ? 'खोज रहे हैं...' : 'फ्लाइट खोजें'}
            </button>
          </div>

          {/* Smart Cache & Manual Refresh Bar (no 30s auto-polling to protect API quota) */}
          <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-600">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-2.5 py-0.5 rounded-full bg-green-50 text-[#0D5C34] font-bold">
                20-मिनट स्मार्ट कैश सक्रिय (कोटा सुरक्षा)
              </span>
              {isCached && (
                <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 font-semibold">
                  कैश्ड परिणाम
                </span>
              )}
              {lastUpdated && <span className="num-tabular">अंतिम अपडेट: {lastUpdated}</span>}
            </div>

            <button
              type="button"
              onClick={() => fetchFlights({ refresh: true })}
              disabled={loading}
              className="px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-100 font-bold text-[#111827] transition disabled:opacity-60"
            >
              {loading ? 'रिफ्रेश हो रहा है...' : '↻ रिफ्रेश'}
            </button>
          </div>
        </div>

        {/* Preview Notice (shown only when API env vars are missing or upstream returns an error) */}
        {!isLive && (
          <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-lg px-4 py-2.5 text-xs">
            <strong>सूचना (Preview Mode):</strong>{' '}
            {previewInfo.reason === 'upstream_error' && previewInfo.upstreamStatus ? (
              <>
                लाइव फ्लाइट API से अस्थायी त्रुटि (<code>HTTP {previewInfo.upstreamStatus}</code>) मिली है, इसलिए अभी सांकेतिक उड़ान डेटा दिखाया जा रहा है।
              </>
            ) : previewInfo.reason === 'network_error' ? (
              <>लाइव फ्लाइट API अभी अनुपलब्ध है, इसलिए अभी सांकेतिक उड़ान डेटा दिखाया जा रहा है।</>
            ) : (
              <>
                अभी सांकेतिक किराया व उड़ान स्थिति दिखाई जा रही है। लाइव API डेटा के लिए Vercel Environment Variables में <code>FLIGHT_API_KEY</code> और <code>FLIGHT_API_HOST</code> जोड़ें।
              </>
            )}{' '}
            अंतिम किराये व बुकिंग हेतु एयरलाइन / Google Flights पर पुष्टि करें।
          </div>
        )}

        {/* Flight Result Cards */}
        <div className="space-y-4">
          {isLive && hasSearched && !loading && flights.length === 0 && (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-600">
              इस रूट और तारीख पर कोई उड़ान नहीं मिली। कृपया दूसरी तारीख या एयरपोर्ट चुनें।
            </div>
          )}

          {flights.map((fl) => {
            const isAlert = fl.status === 'DELAYED' || fl.status === 'CANCELLED';
            const fallbackBookUrl = `https://www.google.com/travel/flights?q=${encodeURIComponent(
              tripType === 'roundtrip' && retDate
                ? `Flights from ${fl.from || from} to ${fl.to || to} on ${depDate} returning ${retDate}`
                : `Flights from ${fl.from || from} to ${fl.to || to} on ${depDate}`
            )}`;
            return (
              <article
                key={fl.id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-5 hover:border-[#0D5C34]/40 transition flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                {/* Airline + Flight No + Status */}
                <div className="flex items-center gap-3 min-w-[200px]">
                  <div className="w-11 h-11 rounded-xl bg-brand-primary-light text-[#0D5C34] flex items-center justify-center shrink-0">
                    <Plane className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-base text-[#111827]">
                        {fl.airline}
                      </span>
                      <span className="text-xs font-bold text-gray-500 num-tabular">
                        {fl.flightNo}
                      </span>
                    </div>
                    <span
                      className={`inline-block mt-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
                        isAlert
                          ? 'bg-red-50 text-[#D32F2F] border border-red-200'
                          : 'bg-[#0D5C34]/10 text-[#0D5C34] border border-[#0D5C34]/25'
                      }`}
                    >
                      {fl.status}
                    </span>
                  </div>
                </div>

                {/* Timeline: Dep / Duration / Stops / Arr */}
                <div className="flex items-center justify-between sm:justify-center gap-4 flex-1 num-tabular">
                  <div className="text-center">
                    <p className="text-xl font-extrabold text-[#111827]">{fl.depTime}</p>
                    <p className="text-xs font-bold text-[#0D5C34]">{fl.from || from}</p>
                  </div>

                  <div className="text-center px-3 min-w-[120px]">
                    <p className="text-xs font-semibold text-gray-500">{fl.duration}</p>
                    <div className="h-0.5 bg-gray-300 my-1.5 rounded-full relative">
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#0D5C34]" />
                      <span className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-brand-breaking" />
                    </div>
                    <p className="text-[11px] font-bold text-gray-600">{fl.stops}</p>
                  </div>

                  <div className="text-center">
                    <p className="text-xl font-extrabold text-[#111827]">{fl.arrTime}</p>
                    <p className="text-xs font-bold text-[#0D5C34]">{fl.to || to}</p>
                  </div>
                </div>

                {/* Price, Seats Alert & Book Button */}
                <div className="flex sm:flex-row lg:flex-col items-center lg:items-end justify-between gap-2 pt-3 lg:pt-0 border-t lg:border-t-0 border-gray-100 shrink-0">
                  <div className="text-left lg:text-right">
                    <p className="text-xl font-extrabold text-[#111827] num-tabular">
                      {Number(fl.fare) > 0
                        ? `₹${Number(fl.fare).toLocaleString('en-IN')}`
                        : 'किराया जांचें'}
                    </p>
                    {fl.seatsLeft != null && fl.seatsLeft > 0 && fl.seatsLeft <= 5 && (
                      <p className="text-[11px] font-extrabold text-[#D32F2F] num-tabular">
                        केवल {fl.seatsLeft} सीटें बाकी
                      </p>
                    )}
                  </div>

                  <a
                    href={fl.bookingUrl || fallbackBookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-breaking hover:bg-brand-breaking-dark text-white text-sm font-bold transition whitespace-nowrap"
                  >
                    बुक करें → <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
