import React, { useState, useEffect, useCallback } from 'react';
import { STATIONS_LIST } from '../data/stationsList';
import { usePageMeta } from '../utils/seo';

const CLASSES = [
  { code: 'SL', label: 'Sleeper (SL)' },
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

function normalizeAvailability(train) {
  if (train.availability && typeof train.availability === 'object') {
    return train.availability;
  }
  const map = {};
  (train.classes || []).forEach((cls) => {
    const raw = String(cls.status || '').toUpperCase();
    const type = raw.includes('AVL') || raw.includes('AVAILABLE')
      ? 'AVL'
      : raw.includes('RAC')
      ? 'RAC'
      : raw.includes('WL')
      ? 'WL'
      : 'REGRET';
    map[cls.type] = {
      type,
      status: cls.label || cls.status,
      fare: Number(cls.fare) || 0,
    };
  });
  return map;
}

function buildFallbackTrains(from, to) {
  const tick = Math.floor(Date.now() / 30000) % 4;
  return [
    {
      trainNumber: '12439',
      trainName: `${from} – ${to} Rajdhani Express`,
      runDays: 'Wed, Sat',
      depTime: '18:25',
      arrTime: '10:50',
      duration: '16h 25m',
      availability: {
        '3A': { type: 'AVL', status: `AVL-${22 + tick}`, fare: 2550 },
        '2A': { type: 'RAC', status: `RAC-${6 + tick}`, fare: 3480 },
        '1A': { type: 'AVL', status: 'AVL-4', fare: 5120 },
      },
    },
    {
      trainNumber: '20898',
      trainName: `${from} – ${to} Vande Bharat Express`,
      runDays: 'Mon, Wed, Thu, Fri, Sat, Sun',
      depTime: '05:15',
      arrTime: '12:20',
      duration: '7h 05m',
      availability: {
        CC: { type: 'AVL', status: `AVL-${62 - tick}`, fare: 1355 },
        EC: { type: 'AVL', status: 'AVL-12', fare: 2430 },
        '2S': { type: 'AVL', status: 'AVL-40', fare: 620 },
      },
    },
    {
      trainNumber: '12801',
      trainName: 'Purushottam Superfast Express',
      runDays: 'Daily',
      depTime: '21:45',
      arrTime: '04:00',
      duration: '30h 15m',
      availability: {
        SL: { type: 'WL', status: `WL-${14 + tick}`, fare: 725 },
        '3A': { type: 'AVL', status: `AVL-${9 + tick}`, fare: 1910 },
        '2A': { type: 'WL', status: 'WL-5', fare: 2740 },
        '1A': { type: 'REGRET', status: 'REGRET', fare: 4620 },
      },
    },
  ];
}

export default function RailwayPage() {
  const today = new Date().toISOString().split('T')[0];

  usePageMeta({
    title: 'भारतीय रेलवे — ट्रेन व लाइव सीट उपलब्धता',
    description:
      'From / To ट्रेन खोजें, क्लास व कोटा चुनें और हर 30 सेकंड में लाइव सीट उपलब्धता देखें।',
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
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [countdown, setCountdown] = useState(30);
  const [hasSearched, setHasSearched] = useState(false);

  const fetchTrains = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ from, to, date, classType, quota });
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

  // Initial search
  useEffect(() => {
    fetchTrains();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 30-second live auto-refresh timer (pauses cleanly when tab is hidden)
  useEffect(() => {
    if (!autoRefresh || !hasSearched) return undefined;
    const timer = setInterval(() => {
      if (document.hidden) return;
      setCountdown((prev) => {
        if (prev <= 1) {
          fetchTrains();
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

  const getBadgeStyle = (type) => {
    if (type === 'AVL') return 'bg-[#0D5C34]/10 text-[#0D5C34] border-[#0D5C34]/30';
    if (type === 'RAC') return 'bg-amber-100 text-amber-800 border-amber-300';
    if (type === 'WL') return 'bg-brand-breaking/10 text-brand-breaking border-brand-breaking/30';
    return 'bg-gray-100 text-gray-500 border-gray-300';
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
              From / To खोजें, क्लास व कोटा चुनें और हर 30 सेकंड में लाइव स्टेटस देखें।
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
                क्लास (Class)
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
                ऑटो-रिफ्रेश (हर 30 सेकंड)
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
                onClick={fetchTrains}
                disabled={loading}
                className="px-5 py-2.5 rounded-lg bg-[#0D5C34] hover:bg-[#094728] text-white font-semibold text-sm transition disabled:opacity-60"
              >
                {loading ? 'खोज रहे हैं...' : 'ट्रेन व सीट खोजें'}
              </button>
              <button
                type="button"
                onClick={fetchTrains}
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
              <strong>सूचना:</strong> अभी Preview Mode चल रहा है। रियल-टाइम सीट उपलब्धता दिखाने के लिए Vercel Environment Variables में <code>RAILWAY_API_KEY</code> और <code>RAILWAY_API_HOST</code> जोड़ें।
            </div>
          )}

          {trains.map((t) => {
            const availMap = normalizeAvailability(t);
            const runDays = Array.isArray(t.runningDays)
              ? t.runningDays.join(', ')
              : t.runDays || 'Daily';
            const depTime = t.depTime || t.departureTime || '--:--';
            const arrTime = t.arrTime || t.arrivalTime || '--:--';

            return (
              <div
                key={t.trainNumber}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 hover:border-[#0D5C34]/40 transition"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-gray-100 pb-3">
                  <div>
                    <span className="inline-block bg-[#111827] text-white text-xs font-bold px-2 py-0.5 rounded mr-2 num-tabular">
                      {t.trainNumber}
                    </span>
                    <span className="font-bold text-lg">{t.trainName}</span>
                    <div className="text-xs text-gray-500 mt-1">संचालन: {runDays}</div>
                  </div>
                  <div className="flex items-center gap-4 text-sm font-semibold num-tabular">
                    <div>
                      <div className="text-lg">{depTime}</div>
                      <div className="text-xs text-gray-500">{from}</div>
                    </div>
                    <div className="text-xs text-gray-400 border-t border-dashed border-gray-300 px-3 pt-1">
                      {t.duration}
                    </div>
                    <div>
                      <div className="text-lg">{arrTime}</div>
                      <div className="text-xs text-gray-500">{to}</div>
                    </div>
                  </div>
                </div>

                {/* Seat Availability Chips */}
                <div className="mt-4 flex flex-wrap gap-3 items-center justify-between">
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(availMap).map(([cls, info]) => (
                      <div
                        key={cls}
                        className={`border rounded-lg px-3 py-2 min-w-[115px] text-center ${getBadgeStyle(
                          info.type
                        )}`}
                      >
                        <div className="text-xs font-bold">{cls}</div>
                        <div className="text-xs font-semibold mt-0.5 num-tabular">{info.status}</div>
                        {info.fare > 0 && (
                          <div className="text-[11px] opacity-80 mt-0.5 num-tabular">₹{info.fare}</div>
                        )}
                      </div>
                    ))}
                  </div>

                  <a
                    href="https://www.irctc.co.in/nget/train-search"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block px-4 py-2 rounded-lg bg-brand-breaking hover:bg-brand-breaking-dark text-white text-sm font-semibold transition"
                  >
                    IRCTC पर बुक करें →
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
