import React, { useState, useEffect, useCallback } from 'react';
import { STATIONS_LIST } from '../data/stationsList';
import { usePageMeta } from '../utils/seo';

const CLASSES = [
  { code: 'SL', label: 'Sleeper (SL)' },
  { code: '3E', label: 'AC 3 Economy (3E)' },
  { code: '3A', label: 'AC 3 Tier (3A)' },
  { code: '2A', label: 'AC 2 Tier (2A)' },
  { code: '1A', label: 'AC First (1A)' },
  { code: 'CC', label: 'Chair Car (CC)' },
  { code: '2S', label: 'Second Sitting (2S)' },
];

const QUOTAS = [
  { code: 'GN', label: 'General (सामान्य)' },
  { code: 'TQ', label: 'Tatkal (तत्काल)' },
  { code: 'LD', label: 'Ladies (महिला)' },
  { code: 'SS', label: 'Senior Citizen (वरिष्ठ नागरिक)' },
];

function computeRelativeMinutes(isoStr) {
  if (!isoStr) return 'अभी अपडेट हुआ';
  const diffMs = Date.now() - new Date(isoStr).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins === 0) return 'अभी अपडेट हुआ';
  if (mins === 1) return '1 min ago';
  return `${mins} mins ago`;
}

function buildFallbackTrains(from, to) {
  return [
    {
      trainNumber: '12439',
      trainName: `${from} – ${to} Rajdhani Express`,
      fromStation: from,
      toStation: to,
      departureTime: '18:25',
      arrivalTime: '10:50',
      dayOffset: 1,
      duration: '16h 25m',
      distance: '1342',
      halts: 12,
      runningDays: ['Wed', 'Sat'],
      estimatedFare: 2550,
    },
    {
      trainNumber: '12877',
      trainName: 'NDLS GARIB RATH',
      fromStation: from,
      toStation: to,
      departureTime: '16:25',
      arrivalTime: '11:10',
      dayOffset: 1,
      duration: '18h 45m',
      distance: '1342',
      halts: 15,
      runningDays: ['Mon', 'Tue', 'Fri'],
      estimatedFare: 1135,
    },
    {
      trainNumber: '12801',
      trainName: 'Purushottam Superfast Express',
      fromStation: from,
      toStation: to,
      departureTime: '21:45',
      arrivalTime: '04:00',
      dayOffset: 2,
      duration: '30h 15m',
      distance: '1495',
      halts: 28,
      runningDays: ['Daily'],
      estimatedFare: 725,
    },
  ];
}

function buildFallbackSeatCards(trainNumber, date) {
  const nowIso = new Date().toISOString();
  if (trainNumber === '12877') {
    return {
      isLive: false,
      cached: false,
      updatedAt: nowIso,
      date,
      cards: [
        { classCode: '3A', className: 'Third AC', quota: 'GN', quotaLabel: 'General', fare: 1135, status: 'WL-14', statusType: 'WL', subtext: 'मध्यम कन्फर्मेशन संभावना', updatedAt: nowIso },
        { classCode: '3A', className: 'Third AC', quota: 'TQ', quotaLabel: 'Tatkal', fare: 1455, status: 'AVAILABLE-12', statusType: 'AVL', subtext: 'कन्फर्म सीट उपलब्ध', updatedAt: nowIso },
      ],
    };
  }
  return {
    isLive: false,
    cached: false,
    updatedAt: nowIso,
    date,
    cards: [
      { classCode: 'SL', className: 'Sleeper', quota: 'GN', quotaLabel: 'General', fare: 615, status: 'WL-14', statusType: 'WL', subtext: 'मध्यम कन्फर्मेशन संभावना', updatedAt: nowIso },
      { classCode: '3E', className: 'AC 3 Economy', quota: 'GN', quotaLabel: 'General', fare: 1480, status: 'RAC-6', statusType: 'RAC', subtext: 'उच्च कन्फर्मेशन संभावना', updatedAt: nowIso },
      { classCode: '3A', className: 'Third AC', quota: 'GN', quotaLabel: 'General', fare: 1625, status: 'AVAILABLE-22', statusType: 'AVL', subtext: 'कन्फर्म सीट उपलब्ध', updatedAt: nowIso },
      { classCode: '2A', className: 'Second AC', quota: 'GN', quotaLabel: 'General', fare: 2340, status: 'AVAILABLE-8', statusType: 'AVL', subtext: 'कन्फर्म सीट उपलब्ध', updatedAt: nowIso },
      { classCode: '1A', className: 'First AC', quota: 'GN', quotaLabel: 'General', fare: 3920, status: 'Not Available', statusType: 'NA', subtext: 'No more booking', updatedAt: nowIso },
      { classCode: 'SL', className: 'Sleeper', quota: 'TQ', quotaLabel: 'Tatkal', fare: 815, status: 'WL-10', statusType: 'WL', subtext: 'अच्छी कन्फर्मेशन संभावना', updatedAt: nowIso },
      { classCode: '3A', className: 'Third AC', quota: 'TQ', quotaLabel: 'Tatkal', fare: 2045, status: 'AVAILABLE-12', statusType: 'AVL', subtext: 'कन्फर्म सीट उपलब्ध', updatedAt: nowIso },
      { classCode: '2A', className: 'Second AC', quota: 'TQ', quotaLabel: 'Tatkal', fare: 2865, status: 'RAC-3', statusType: 'RAC', subtext: 'उच्च कन्फर्मेशन संभावना', updatedAt: nowIso },
    ],
  };
}

function getCardTheme(statusType) {
  if (statusType === 'AVL') {
    return {
      card: 'border-emerald-300 bg-emerald-50/70 hover:bg-emerald-50',
      status: 'text-[#0D5C34]',
    };
  }
  if (statusType === 'RAC') {
    return {
      card: 'border-amber-300 bg-amber-50/70 hover:bg-amber-50',
      status: 'text-amber-800',
    };
  }
  if (statusType === 'WL') {
    return {
      card: 'border-red-300 bg-red-50/60 hover:bg-red-50',
      status: 'text-[#D32F2F]',
    };
  }
  return {
    card: 'border-gray-200 bg-gray-50 hover:bg-gray-100',
    status: 'text-red-700',
  };
}

export default function RailwayPage() {
  const today = new Date().toISOString().split('T')[0];

  usePageMeta({
    title: 'भारतीय रेलवे — ट्रेन व लाइव सीट उपलब्धता',
    description:
      'From / To ट्रेन खोजें, General व Tatkal सीट उपलब्धता और असली किराया देखें (api.irctc.dev लाइव डेटा)।',
    canonicalPath: '/railway',
  });

  const [from, setFrom] = useState('RNC');
  const [to, setTo] = useState('NDLS');
  const [date, setDate] = useState(today);
  const [classType, setClassType] = useState('3A');
  const [quota, setQuota] = useState('GN');

  const [trains, setTrains] = useState([]);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const [hasSearched, setHasSearched] = useState(false);

  // Per-train live seat & fare cache keyed by `${trainNo}|${from}|${to}|${date}`
  const [seatData, setSeatData] = useState({});
  const [seatLoading, setSeatLoading] = useState({});
  const [seatError, setSeatError] = useState({});

  const fetchTrains = useCallback(async (force = false) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ from, to, date, classType, quota });
      if (force) params.set('refresh', '1');
      const res = await fetch(`/api/railway?${params.toString()}`);
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error('Preview fallback');
      }
      const data = await res.json();
      setTrains(Array.isArray(data.trains) ? data.trains : []);
      setIsLive(Boolean(data.isLive));
      setLastUpdated(new Date(data.updatedAt || Date.now()).toLocaleTimeString('hi-IN'));
    } catch {
      setTrains(buildFallbackTrains(from, to));
      setIsLive(false);
      setLastUpdated(new Date().toLocaleTimeString('hi-IN'));
    } finally {
      setCountdown(30);
      setHasSearched(true);
      setLoading(false);
    }
  }, [from, to, date, classType, quota]);

  const fetchSeatCards = useCallback(async (trainNo, force = false) => {
    const key = `${trainNo}|${from}|${to}|${date}`;
    setSeatLoading((prev) => ({ ...prev, [key]: true }));
    setSeatError((prev) => ({ ...prev, [key]: '' }));
    try {
      const params = new URLSearchParams({
        action: 'seats',
        trainNo,
        from,
        to,
        date,
      });
      if (force) params.set('refresh', '1');
      const res = await fetch(`/api/railway?${params.toString()}`);
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('PREVIEW_FALLBACK');
      }
      const data = await res.json();
      if (!res.ok) {
        setSeatError((prev) => ({
          ...prev,
          [key]: data?.error || 'लाइव सीट डेटा अभी उपलब्ध नहीं है। कृपया थोड़ी देर बाद पुनः प्रयास करें।',
        }));
        return;
      }
      if (!Array.isArray(data.cards)) {
        throw new Error('Invalid seat response');
      }
      setSeatData((prev) => ({ ...prev, [key]: data }));
    } catch (err) {
      if (err?.message === 'PREVIEW_FALLBACK') {
        setSeatData((prev) => ({ ...prev, [key]: buildFallbackSeatCards(trainNo, date) }));
      } else {
        setSeatError((prev) => ({
          ...prev,
          [key]: 'नेटवर्क त्रुटि: सीट व किराया लोड नहीं हो सका।',
        }));
      }
    } finally {
      setSeatLoading((prev) => ({ ...prev, [key]: false }));
    }
  }, [from, to, date]);

  // Initial search
  useEffect(() => {
    fetchTrains(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Optional 30s auto-refresh for train list (server caches train list 5m & seats 10m to save API credits)
  useEffect(() => {
    if (!autoRefresh || !hasSearched) return undefined;
    const timer = setInterval(() => {
      if (document.hidden) return;
      setCountdown((prev) => {
        if (prev <= 1) {
          fetchTrains(false);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [autoRefresh, hasSearched, fetchTrains]);

  const swapStations = () => {
    setFrom(to);
    setTo(from);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-[#111827] pb-12">
      {/* Header Banner */}
      <div className="bg-[#0D5C34] text-white py-6 px-4 shadow-md">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">
              भारतीय रेलवे — ट्रेन व लाइव सीट उपलब्धता
            </h1>
            <p className="text-sm text-green-100 mt-1">
              General (GN) और Tatkal (TQ) लाइव सीट उपलब्धता व असली किराया (10-मिनट स्मार्ट कैश)।
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span
              className={`px-3 py-1 rounded-full ${
                isLive ? 'bg-green-500 text-white' : 'bg-amber-400 text-[#111827]'
              }`}
            >
              {isLive ? '● LIVE API CONNECTED' : '● PREVIEW MODE (API Key Pending)'}
            </span>
          </div>
        </div>
      </div>

      {/* Search Card */}
      <div className="max-w-6xl mx-auto px-4 -mt-5">
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            {/* From */}
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                कहाँ से (From)
              </label>
              <select
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0D5C34] outline-none"
              >
                {STATIONS_LIST.map((st) => (
                  <option key={st.code} value={st.code}>
                    {st.code} — {st.nameHi} ({st.nameEn || st.name})
                  </option>
                ))}
              </select>
            </div>

            {/* Swap */}
            <div className="md:col-span-1 flex justify-center">
              <button
                type="button"
                onClick={swapStations}
                title="Swap Stations"
                className="w-full md:w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-100 font-bold text-[#0D5C34] transition"
              >
                ⇄
              </button>
            </div>

            {/* To */}
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                कहाँ तक (To)
              </label>
              <select
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0D5C34] outline-none"
              >
                {STATIONS_LIST.map((st) => (
                  <option key={st.code} value={st.code}>
                    {st.code} — {st.nameHi} ({st.nameEn || st.name})
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                यात्रा तिथि (Date)
              </label>
              <input
                type="date"
                value={date}
                min={today}
                onChange={(e) => setDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0D5C34] outline-none"
              />
            </div>

            {/* Class */}
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                प्राथमिक क्लास (Class)
              </label>
              <select
                value={classType}
                onChange={(e) => setClassType(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-[#0D5C34] outline-none"
              >
                {CLASSES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center mt-4 pt-4 border-t border-gray-100">
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                कोटा (Quota)
              </label>
              <select
                value={quota}
                onChange={(e) => setQuota(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none"
              >
                {QUOTAS.map((q) => (
                  <option key={q.code} value={q.code}>
                    {q.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-5 flex flex-wrap items-center gap-3 text-xs text-gray-600 mt-2 md:mt-5">
              <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="accent-[#0D5C34] w-4 h-4"
                />
                ऑटो-रिफ्रेश (30s • कैश्ड)
              </label>
              {autoRefresh && (
                <span className="px-2 py-1 rounded bg-green-50 text-[#0D5C34] font-semibold num-tabular">
                  अगला अपडेट: {countdown}s
                </span>
              )}
              {lastUpdated && <span className="num-tabular">अंतिम अपडेट: {lastUpdated}</span>}
            </div>

            <div className="md:col-span-4 flex gap-2 mt-2 md:mt-4 justify-end">
              <button
                type="button"
                onClick={() => fetchTrains(false)}
                disabled={loading}
                className="px-5 py-2.5 rounded-lg bg-[#0D5C34] hover:bg-[#094728] text-white font-semibold text-sm transition disabled:opacity-60"
              >
                {loading ? 'खोज रहे हैं...' : 'ट्रेन खोजें'}
              </button>
              <button
                type="button"
                onClick={() => fetchTrains(true)}
                className="px-3 py-2.5 rounded-lg border border-gray-300 hover:bg-gray-100 text-sm font-medium"
              >
                ↻ रिफ्रेश
              </button>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="mt-6 space-y-4">
          {!isLive && (
            <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-lg px-4 py-2.5 text-xs">
              <strong>सूचना:</strong> अभी Preview Mode चल रहा है। रियल-टाइम सीट उपलब्धता दिखाने के लिए Vercel Environment Variables में <code>RAILWAY_API_HOST</code> और <code>RAILWAY_API_KEY</code> जोड़ें।
            </div>
          )}

          {trains.length === 0 && hasSearched && !loading && (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center text-sm text-gray-600">
              इस रूट और तारीख पर कोई सीधी ट्रेन नहीं मिली। कृपया दूसरी तारीख या स्टेशन चुनें।
            </div>
          )}

          {trains.map((t) => {
            const trainNumber = t.trainNumber || t.trainNo || '—';
            const seatKey = `${trainNumber}|${from}|${to}|${date}`;
            const seatInfo = seatData[seatKey];
            const isSeatLoading = Boolean(seatLoading[seatKey]);
            const cards = Array.isArray(seatInfo?.cards) ? seatInfo.cards : [];

            const runDays = Array.isArray(t.runningDays)
              ? t.runningDays.join(', ')
              : t.runDays || 'Daily';
            const depTime = t.depTime || t.departureTime || t.departure || '--:--';
            const arrTime = t.arrTime || t.arrivalTime || t.arrival || '--:--';
            const duration = t.duration && t.duration !== '--' ? t.duration : '—';
            const dayOffset = Number(t.dayOffset || 0);

            return (
              <div
                key={`${trainNumber}-${depTime}`}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 sm:p-5 hover:border-[#0D5C34]/40 transition"
              >
                {/* Train Header Row */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-gray-100 pb-3.5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-block bg-[#111827] text-white text-xs font-extrabold px-2.5 py-0.5 rounded num-tabular">
                        {trainNumber}
                      </span>
                      <span className="font-extrabold text-base sm:text-lg text-[#111827] leading-snug">
                        {t.trainName}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 mt-1">
                      <span>संचालन: {runDays}</span>
                      {t.distance && <span className="num-tabular">• {t.distance} km</span>}
                      {t.halts != null && <span className="num-tabular">• {t.halts} स्टॉप</span>}
                    </div>
                  </div>

                  {/* Departure -> Duration -> Arrival */}
                  <div className="flex items-center gap-3 sm:gap-4 text-sm font-semibold num-tabular shrink-0">
                    <div className="text-left">
                      <div className="text-lg font-extrabold leading-tight text-[#111827]">{depTime}</div>
                      <div className="text-[11.5px] text-gray-500">{t.fromStation || from}</div>
                    </div>
                    <div className="text-center min-w-[78px]">
                      <div className="text-[11px] font-bold text-gray-500 pb-0.5">{duration}</div>
                      <div className="border-t border-dashed border-gray-300 relative">
                        <span className="block w-1.5 h-1.5 rounded-full bg-[#0D5C34] absolute -left-0.5 -top-[3.5px]" />
                        <span className="block w-1.5 h-1.5 rounded-full bg-[#0D5C34] absolute -right-0.5 -top-[3.5px]" />
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-extrabold leading-tight text-[#111827]">
                        {arrTime}
                        {dayOffset > 0 && (
                          <sup className="text-[10px] font-bold text-amber-700 ml-0.5">+{dayOffset}</sup>
                        )}
                      </div>
                      <div className="text-[11.5px] text-gray-500">{t.toStation || to}</div>
                    </div>
                  </div>
                </div>

                {/* Action Row: Check Seats button + IRCTC booking link */}
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fetchSeatCards(trainNumber, Boolean(seatInfo))}
                      disabled={isSeatLoading || trainNumber === '—'}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0D5C34] hover:bg-[#094728] text-white text-xs sm:text-sm font-bold transition disabled:opacity-60"
                    >
                      {isSeatLoading
                        ? 'सीट व किराया लोड हो रहे हैं...'
                        : seatInfo
                        ? '↻ सीट व किराया अपडेट करें'
                        : 'सीट व किराया देखें'}
                    </button>
                    {!seatInfo && t.estimatedFare > 0 && (
                      <span className="text-xs text-gray-500 font-medium num-tabular">
                        अनुमानित शुरुआती किराया: <strong className="text-gray-800">₹{t.estimatedFare}</strong>
                      </span>
                    )}
                    {seatInfo && (
                      <span className="text-[11.5px] text-gray-500 num-tabular">
                        {seatInfo.isLive ? '● लाइव' : '● प्रीव्यू'}
                        {seatInfo.cached ? ' (कैश)' : ''} • {computeRelativeMinutes(seatInfo.updatedAt)}
                      </span>
                    )}
                  </div>

                  <a
                    href="https://www.irctc.co.in/nget/train-search"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block px-4 py-2 rounded-lg bg-brand-breaking hover:bg-brand-breaking-dark text-white text-xs sm:text-sm font-semibold transition"
                  >
                    IRCTC पर बुक करें →
                  </a>
                </div>

                {seatError[seatKey] && (
                  <p className="mt-2.5 text-xs text-red-700 font-medium">{seatError[seatKey]}</p>
                )}

                {/* Horizontal ixigo / ConfirmTkt Style Class & Quota Cards */}
                {isSeatLoading && !seatInfo && (
                  <div className="mt-4 overflow-x-auto flex gap-3 pb-2">
                    {[1, 2, 3, 4].map((n) => (
                      <div
                        key={n}
                        className="shrink-0 w-[168px] h-[94px] rounded-xl border border-gray-200 bg-gray-100 animate-pulse"
                      />
                    ))}
                  </div>
                )}

                {cards.length > 0 && (
                  <div className="mt-4 overflow-x-auto flex gap-3 pb-2 scrollbar-thin">
                    {cards.map((card) => {
                      const theme = getCardTheme(card.statusType);
                      const isTatkal = card.quota === 'TQ';
                      return (
                        <div
                          key={`${card.classCode}-${card.quota}`}
                          className={`shrink-0 w-[176px] sm:w-[186px] border rounded-xl p-3 flex flex-col justify-between transition shadow-sm ${theme.card}`}
                        >
                          {/* Top Row: Class badge + optional green Tatkal pill + Fare */}
                          <div className="flex items-center justify-between gap-1.5">
                            <div className="flex items-center gap-1 min-w-0">
                              <span className="inline-block px-1.5 py-0.5 rounded bg-white border border-gray-300 text-[11px] font-extrabold text-[#111827] num-tabular">
                                {card.classCode}
                              </span>
                              {isTatkal && (
                                <span className="inline-block px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                                  Tatkal
                                </span>
                              )}
                            </div>
                            <span className="text-xs font-extrabold text-[#111827] num-tabular shrink-0">
                              {card.fare > 0 ? `₹${card.fare.toLocaleString('en-IN')}` : '—'}
                            </span>
                          </div>

                          {/* Middle: Bold Status */}
                          <div className={`text-[13.5px] font-extrabold mt-2 leading-tight num-tabular ${theme.status}`}>
                            {card.status}
                          </div>

                          {/* Bottom: Subtext / Updated timestamp */}
                          <div className="mt-1.5 flex flex-col gap-0.5">
                            <span className="text-[11px] text-gray-600 leading-tight truncate" title={card.subtext}>
                              {card.subtext}
                            </span>
                            <span className="text-[10px] text-gray-400 num-tabular">
                              {computeRelativeMinutes(card.updatedAt)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {seatInfo && cards.length === 0 && !isSeatLoading && (
                  <p className="mt-3 text-xs text-gray-500">
                    इस ट्रेन के लिए इस तारीख पर सीट/किराया जानकारी अभी उपलब्ध नहीं है।
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
