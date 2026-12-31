import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  TrainFront,
  ArrowLeftRight,
  Search,
  RefreshCw,
  ExternalLink,
  Clock,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Radio,
  Copy,
  Check,
} from 'lucide-react';
import { STATIONS_LIST, TRAIN_CLASSES, TRAIN_QUOTAS } from '../data/stationsList';
import { usePageMeta } from '../utils/seo';
import AdSlot from '../components/AdSlot';

const IRCTC_URL = 'https://www.irctc.co.in/nget/train-search';

function StationAutocomplete({ id, label, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(() => {
    const found = STATIONS_LIST.find((s) => s.code === value);
    return found ? `${found.code} - ${found.nameHi}` : value;
  });
  const ref = useRef(null);

  useEffect(() => {
    const found = STATIONS_LIST.find((s) => s.code === value);
    setText(found ? `${found.code} - ${found.nameHi}` : value);
  }, [value]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const q = text.trim().toLowerCase();
  const filtered = STATIONS_LIST.filter((s) => {
    if (!q || q.includes(' - ')) return true;
    return (
      s.code.toLowerCase().includes(q) ||
      s.nameHi.toLowerCase().includes(q) ||
      s.nameEn.toLowerCase().includes(q) ||
      s.state.toLowerCase().includes(q)
    );
  }).slice(0, 8);

  return (
    <div ref={ref} className="relative">
      <label htmlFor={id} className="block text-xs font-bold text-gray-600 mb-1">
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={text}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
        placeholder="कोड या शहर का नाम लिखें..."
        className="w-full h-11 px-3 text-sm font-bold text-brand-charcoal bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
      />
      {open && filtered.length > 0 && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1 max-h-60 overflow-y-auto bg-white border border-gray-200 rounded-xl shadow-xl z-30 divide-y divide-gray-100"
        >
          {filtered.map((st) => (
            <li key={st.code}>
              <button
                type="button"
                onClick={() => {
                  onChange(st.code);
                  setText(`${st.code} - ${st.nameHi}`);
                  setOpen(false);
                }}
                className="w-full text-left px-3 py-2.5 hover:bg-brand-primary-light/60 flex items-center justify-between gap-2 text-sm"
              >
                <span className="truncate">
                  <strong className="text-brand-primary num-tabular">{st.code}</strong> —{' '}
                  <span className="font-semibold text-gray-900">{st.nameHi}</span>
                </span>
                <span className="text-[11px] text-gray-500 shrink-0">{st.nameEn}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function getBadgeClasses(status) {
  if (status === 'AVAILABLE') {
    return 'bg-[#0D5C34] text-white border-[#0D5C34]';
  }
  if (status === 'RAC') {
    return 'bg-amber-500 text-white border-amber-600';
  }
  return 'bg-[#D32F2F] text-white border-[#B71C1C]';
}

function buildClientFallback({ from, to, date, classType, quota }) {
  const bucket = Math.floor(Date.now() / 30000) % 4;
  return {
    isLive: false,
    mode: 'demo',
    message: 'Demo / Preview mode: Live serverless API env vars not connected yet.',
    query: { from, to, date, classType, quota },
    updatedAt: new Date().toISOString(),
    trains: [
      {
        trainNumber: '12439',
        trainName: `${from} – ${to} Rajdhani Express`,
        departureTime: '18:25',
        arrivalTime: '10:50',
        duration: '16h 25m',
        runningDays: ['Wed', 'Sat'],
        delayMinutes: 10,
        classes: [
          { type: '3A', status: 'AVAILABLE', label: `AVAILABLE-${22 + bucket}`, fare: 2550 },
          { type: '2A', status: 'RAC', label: `RAC-${6 + bucket}`, fare: 3480 },
          { type: '1A', status: 'AVAILABLE', label: 'AVAILABLE-4', fare: 5120 },
        ],
      },
      {
        trainNumber: '20898',
        trainName: `${from} – ${to} Vande Bharat Express`,
        departureTime: '05:15',
        arrivalTime: '12:20',
        duration: '7h 05m',
        runningDays: ['Mon', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        delayMinutes: 0,
        classes: [
          { type: 'CC', status: 'AVAILABLE', label: `AVAILABLE-${62 - bucket}`, fare: 1355 },
          { type: 'EC', status: 'AVAILABLE', label: 'AVAILABLE-12', fare: 2430 },
          { type: '2S', status: 'AVAILABLE', label: 'AVAILABLE-40', fare: 620 },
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
          { type: 'SL', status: 'WL', label: `WL-${14 + bucket}`, fare: 725 },
          { type: '3E', status: 'RAC', label: 'RAC-11', fare: 1790 },
          { type: '3A', status: 'AVAILABLE', label: `AVAILABLE-${9 + bucket}`, fare: 1910 },
          { type: '2A', status: 'WL', label: 'WL-5', fare: 2740 },
          { type: '1A', status: 'REGRET', label: 'REGRET', fare: 4620 },
        ],
      },
    ],
  };
}

export default function RailwayPage() {
  const [from, setFrom] = useState('RNC');
  const [to, setTo] = useState('NDLS');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [classType, setClassType] = useState('3A');
  const [quota, setQuota] = useState('GENERAL');

  const [autoRefresh, setAutoRefresh] = useState(true);
  const [countdown, setCountdown] = useState(30);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [result, setResult] = useState(null);
  const [copiedNo, setCopiedNo] = useState('');

  usePageMeta({
    title: 'भारतीय रेलवे लाइव सीट व ट्रेन खोज (30s Live Refresh)',
    description:
      'रांची, हटिया, नई दिल्ली, पटना, हावड़ा, मुंबई व वाराणसी रूट पर लाइव ट्रेन खोज, क्लास-वाइज सीट उपलब्धता (AVAILABLE, RAC, WL) और सीधा IRCTC बुकिंग लिंक।',
    canonicalPath: '/railway',
  });

  const runSearch = useCallback(
    async (params = { from, to, date, classType, quota }) => {
      setLoading(true);
      setHasSearched(true);
      try {
        const qs = new URLSearchParams(params).toString();
        const res = await fetch(`/api/railway?${qs}`, { headers: { Accept: 'application/json' } });
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          throw new Error('Serverless API unavailable in local Vite mode');
        }
        const json = await res.json();
        setResult(json);
      } catch {
        setResult(buildClientFallback(params));
      } finally {
        setLoading(false);
        setCountdown(30);
      }
    },
    [from, to, date, classType, quota]
  );

  // Initial default search on mount so page immediately shows rich train availability
  useEffect(() => {
    runSearch({ from: 'RNC', to: 'NDLS', date, classType: '3A', quota: 'GENERAL' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 30-second live auto-refresh countdown (pauses automatically when browser tab is hidden)
  useEffect(() => {
    if (!hasSearched || !autoRefresh) return undefined;
    const id = setInterval(() => {
      if (document.hidden) return;
      setCountdown((prev) => {
        if (prev <= 1) {
          runSearch();
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [hasSearched, autoRefresh, runSearch]);

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch({ from, to, date, classType, quota });
  };

  const handleCopy = async (trainNumber) => {
    try {
      await navigator.clipboard.writeText(trainNumber);
    } catch {
      // ignore
    }
    setCopiedNo(trainNumber);
    setTimeout(() => setCopiedNo(''), 2500);
  };

  const lastUpdatedText = result?.updatedAt
    ? new Intl.DateTimeFormat('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: 'Asia/Kolkata',
      }).format(new Date(result.updatedAt)) + ' IST'
    : '—';

  return (
    <div className="max-w-[1320px] mx-auto px-3 sm:px-4 py-5 sm:py-7 space-y-6">
      {/* Breadcrumbs */}
      <nav aria-label="ब्रेडक्रम्ब" className="flex items-center gap-1.5 text-xs sm:text-[13px] text-gray-500">
        <Link to="/" className="hover:text-brand-primary font-medium">
          होम
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-bold text-brand-primary">रेलवे / लाइव सीट खोज</span>
      </nav>

      {/* Hero Header */}
      <section className="bg-[#111827] text-white rounded-2xl p-5 sm:p-6 border-b-4 border-[#0D5C34] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-[#0D5C34] px-3 py-0.5 rounded-full">
              <TrainFront className="w-3.5 h-3.5" />
              Indian Railways Live Seat &amp; Train Search
            </span>
            {result?.isLive ? (
              <span className="inline-flex items-center gap-1 text-[11.5px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Live API Connected
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11.5px] font-bold bg-amber-500/20 text-amber-200 border border-amber-400/40 px-2.5 py-0.5 rounded-full">
                <AlertTriangle className="w-3.5 h-3.5" /> Demo / Preview Mode
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            ट्रेन खोजें, लाइव सीट उपलब्धता देखें व IRCTC पर बुक करें
          </h1>
          <p className="text-sm text-gray-300">
            हर 30 सेकंड में ऑटो-रिफ्रेश होने वाला सीट उपलब्धता डैशबोर्ड। लेखक: <strong>Vayuora Media</strong>
          </p>
        </div>

        <a
          href={IRCTC_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D5C34] hover:bg-[#094326] text-white font-bold text-sm shrink-0 transition-colors"
        >
          IRCTC पर बुक करें <ExternalLink className="w-4 h-4" />
        </a>
      </section>

      {/* Standard Search Form Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-brand-border rounded-2xl shadow-card p-4 sm:p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-5">
            <StationAutocomplete id="rail-from" label="From (कहाँ से)" value={from} onChange={setFrom} />
          </div>

          <div className="md:col-span-2 flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="स्टेशन बदलें (Swap)"
              className="w-11 h-11 rounded-full bg-brand-primary-light hover:bg-[#0D5C34] text-[#0D5C34] hover:text-white border border-[#0D5C34]/30 flex items-center justify-center transition-colors font-bold"
              title="Swap From & To"
            >
              <ArrowLeftRight className="w-5 h-5" />
            </button>
          </div>

          <div className="md:col-span-5">
            <StationAutocomplete id="rail-to" label="To (कहाँ तक)" value={to} onChange={setTo} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
          <div>
            <label htmlFor="rail-date" className="block text-xs font-bold text-gray-600 mb-1">
              Journey Date (यात्रा तिथि)
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="rail-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-11 pl-9 pr-3 text-sm font-bold bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5C34]/30"
              />
            </div>
          </div>

          <div>
            <label htmlFor="rail-class" className="block text-xs font-bold text-gray-600 mb-1">
              Class (श्रेणी)
            </label>
            <select
              id="rail-class"
              value={classType}
              onChange={(e) => setClassType(e.target.value)}
              className="w-full h-11 px-3 text-sm font-bold bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5C34]/30"
            >
              {TRAIN_CLASSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="rail-quota" className="block text-xs font-bold text-gray-600 mb-1">
              Quota (कोटा)
            </label>
            <select
              id="rail-quota"
              value={quota}
              onChange={(e) => setQuota(e.target.value)}
              className="w-full h-11 px-3 text-sm font-bold bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0D5C34]/30"
            >
              {TRAIN_QUOTAS.map((q) => (
                <option key={q.value} value={q.value}>
                  {q.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D5C34] hover:bg-[#094326] disabled:opacity-70 text-white font-extrabold text-sm shadow-sm transition-colors"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? 'खोज रहे हैं...' : 'ट्रेन खोजें (Search Trains)'}</span>
          </button>
        </div>
      </form>

      {/* 30-Second Live Auto-Refresh Bar */}
      <section
        aria-label="लाइव ऑटो रिफ्रेश नियंत्रण"
        className="bg-white border border-brand-border rounded-xl shadow-card px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => {
                setAutoRefresh(e.target.checked);
                setCountdown(30);
              }}
              className="sr-only peer"
            />
            <div className="relative w-10 h-5 bg-gray-300 rounded-full peer peer-checked:bg-[#0D5C34] transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:w-4 after:h-4 after:transition-transform peer-checked:after:translate-x-5" />
            <span className="text-sm font-extrabold text-[#111827] flex items-center gap-1.5">
              <Radio className={`w-4 h-4 ${autoRefresh ? 'text-[#0D5C34] animate-pulse' : 'text-gray-400'}`} />
              Live Auto-Refresh (30s)
            </span>
          </label>

          {autoRefresh && (
            <span className="text-xs font-bold text-[#0D5C34] bg-brand-primary-light px-2.5 py-1 rounded-full num-tabular">
              अगला अपडेट: {countdown}s में
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-gray-500 num-tabular">
            अंतिम अपडेट: <strong>{lastUpdatedText}</strong>
          </span>
          <button
            type="button"
            onClick={() => runSearch()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111827] hover:bg-black text-white text-xs font-bold transition-colors disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            अभी रिफ्रेश करें
          </button>
        </div>
      </section>

      {/* Train Results & Class-wise Seat Availability Grid */}
      <section aria-label="उपलब्ध ट्रेन परिणाम" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#111827] num-tabular">
            {from} → {to} ({result?.trains?.length || 0} ट्रेनें • {quota})
          </h2>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="px-2 py-0.5 rounded bg-[#0D5C34] text-white">AVAILABLE</span>
            <span className="px-2 py-0.5 rounded bg-amber-500 text-white">RAC</span>
            <span className="px-2 py-0.5 rounded bg-[#D32F2F] text-white">WL / REGRET</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {(result?.trains || []).map((train) => (
            <article
              key={train.trainNumber}
              className="bg-white border border-brand-border rounded-2xl shadow-card overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="px-4 sm:px-5 py-3.5 bg-brand-surface/70 border-b border-gray-200 flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block text-xs font-extrabold bg-[#111827] text-white px-2 py-0.5 rounded num-tabular">
                      #{train.trainNumber}
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#111827] mt-1">
                      {train.trainName}
                    </h3>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                      train.delayMinutes > 0
                        ? 'bg-red-50 text-[#D32F2F] border border-red-200'
                        : 'bg-brand-primary-light text-[#0D5C34] border border-[#0D5C34]/20'
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                    {train.delayMinutes > 0 ? `${train.delayMinutes}m late` : 'On Time'}
                  </span>
                </div>

                <div className="px-4 sm:px-5 py-4 space-y-4">
                  {/* Timing Row */}
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xl font-extrabold text-[#111827] num-tabular">
                        {train.departureTime}
                      </p>
                      <p className="text-xs font-bold text-[#0D5C34]">{from}</p>
                    </div>
                    <div className="flex-1 text-center px-2">
                      <p className="text-xs font-semibold text-gray-500 num-tabular">
                        {train.duration}
                      </p>
                      <div className="h-0.5 bg-gray-300 my-1.5 rounded-full relative">
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#0D5C34]" />
                        <span className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-[#D32F2F]" />
                      </div>
                      <p className="text-[11px] text-gray-500">
                        {train.runningDays.join(', ')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-extrabold text-[#111827] num-tabular">
                        {train.arrivalTime}
                      </p>
                      <p className="text-xs font-bold text-[#0D5C34]">{to}</p>
                    </div>
                  </div>

                  {/* Class-wise Seat Availability Badges */}
                  <div className="flex flex-wrap gap-2">
                    {train.classes.map((cls) => (
                      <div
                        key={cls.type}
                        className={`rounded-xl border px-3 py-2 text-xs min-w-[104px] ${
                          cls.type === classType ? 'ring-2 ring-[#0D5C34] ring-offset-1' : ''
                        } ${getBadgeClasses(cls.status)}`}
                      >
                        <div className="flex items-center justify-between gap-2 font-extrabold">
                          <span>{cls.type}</span>
                          {cls.fare && <span className="num-tabular opacity-95">₹{cls.fare}</span>}
                        </div>
                        <p className="text-[11px] font-bold num-tabular mt-0.5">{cls.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="px-4 sm:px-5 py-3 bg-brand-surface/50 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(train.trainNumber)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-700 hover:text-[#0D5C34]"
                >
                  {copiedNo === train.trainNumber ? (
                    <Check className="w-3.5 h-3.5 text-[#0D5C34]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedNo === train.trainNumber ? 'नंबर कॉपी हुआ!' : `Copy #${train.trainNumber}`}
                </button>
                <a
                  href={IRCTC_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleCopy(train.trainNumber)}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#0D5C34] hover:bg-[#094326] text-white text-xs font-extrabold transition-colors"
                >
                  IRCTC पर बुक करें <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <AdSlot variant="banner" />

      {/* Editorial API / Preview Mode Notice */}
      <section className="bg-amber-50 border border-amber-300 border-l-4 border-l-amber-500 rounded-xl p-4 flex items-start gap-2.5 text-sm text-amber-950">
        <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed text-amber-900">
          {result?.isLive ? (
            <strong>Live API Connected:</strong>
          ) : (
            <strong>Demo / Preview Mode:</strong>
          )}{' '}
          {result?.message ||
            'यह पृष्ठ सांकेतिक सीट उपलब्धता दिखा रहा है। लाइव बुकिंग एवं अंतिम पुष्टि हेतु कृपया आधिकारिक IRCTC पोर्टल देखें।'}
        </p>
      </section>
    </div>
  );
}
