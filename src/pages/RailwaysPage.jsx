import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  TrainFront,
  Search,
  Clock,
  ExternalLink,
  Copy,
  Check,
  MapPin,
  AlertCircle,
} from 'lucide-react';
import railwaysData from '../data/railways.json';
import { usePageMeta } from '../utils/seo';
import AdSlot from '../components/AdSlot';

function getAvailStyle(text = '') {
  if (/^AVL/i.test(text)) return 'bg-brand-primary-light text-brand-primary border-brand-primary/25';
  if (/^WL/i.test(text)) return 'bg-red-50 text-brand-breaking border-red-200';
  return 'bg-amber-50 text-amber-800 border-amber-200';
}

export default function RailwaysPage() {
  const [query, setQuery] = useState('');
  const [copiedTrain, setCopiedTrain] = useState('');

  usePageMeta({
    title: 'भारतीय रेलवे लाइव स्टेटस, सीट उपलब्धता व IRCTC बुकिंग',
    description:
      'रांची राजधानी, वंदे भारत, जन शताब्दी, पुरुषोत्तम व गोमती एक्सप्रेस का लाइव स्टेटस, सीट उपलब्धता और सीधा IRCTC बुकिंग लिंक।',
    canonicalPath: '/railways',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return railwaysData.trains;
    return railwaysData.trains.filter(
      (t) =>
        t.trainNumber.includes(q) ||
        t.trainName.toLowerCase().includes(q) ||
        t.trainNameHi.toLowerCase().includes(q) ||
        t.route.fromCode.toLowerCase().includes(q) ||
        t.route.toCode.toLowerCase().includes(q) ||
        t.route.fromName.toLowerCase().includes(q) ||
        t.route.toName.toLowerCase().includes(q)
    );
  }, [query]);

  const handleCopyAndBook = async (trainNumber) => {
    try {
      await navigator.clipboard.writeText(trainNumber);
    } catch {
      // Clipboard may be blocked in non-HTTPS environments
    }
    setCopiedTrain(trainNumber);
    setTimeout(() => setCopiedTrain(''), 3000);
  };

  return (
    <div className="max-w-[1320px] mx-auto px-3 sm:px-4 py-5 sm:py-7 space-y-6">
      <nav aria-label="ब्रेडक्रम्ब" className="flex items-center gap-1.5 text-xs sm:text-[13px] text-gray-500">
        <Link to="/" className="hover:text-brand-primary font-medium">
          होम
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-bold text-brand-primary">भारतीय रेलवे व IRCTC</span>
      </nav>

      {/* Hero */}
      <section className="bg-brand-charcoal text-white rounded-2xl p-5 sm:p-7 border-b-4 border-brand-primary flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-brand-primary px-3 py-1 rounded-full">
            <TrainFront className="w-3.5 h-3.5" />
            Vayuora Rail Utilities • Live Status &amp; IRCTC
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            भारतीय रेलवे लाइव ट्रेन स्टेटस व सीट उपलब्धता
          </h1>
          <p className="text-sm text-gray-300">
            प्रमुख रांची, पटना, हावड़ा, लखनऊ व दिल्ली रूट की ट्रेनों की स्थिति देखें और ट्रेन नंबर ऑटो-कॉपी के साथ सीधे आधिकारिक IRCTC पर सीट बुक करें।
          </p>
        </div>

        <a
          href={railwaysData.irctcSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary-dark text-white font-bold text-sm shrink-0 transition-colors"
        >
          IRCTC पोर्टल खोलें <ExternalLink className="w-4 h-4" />
        </a>
      </section>

      {/* Search Bar */}
      <section className="bg-white border border-brand-border rounded-xl shadow-card p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ट्रेन नंबर (जैसे 12439, 20898), नाम या स्टेशन कोड (RNC, NDLS, HWH, LKO) खोजें..."
            className="w-full h-11 pl-10 pr-4 text-sm bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          />
        </div>
        {copiedTrain && (
          <div
            role="status"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-brand-primary-light text-brand-primary text-xs font-extrabold shrink-0"
          >
            <Check className="w-4 h-4" />
            ट्रेन नंबर {copiedTrain} कॉपी हुआ — IRCTC पर पेस्ट करें!
          </div>
        )}
      </section>

      {/* Train Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {filtered.map((t) => {
          const isDelayed = t.liveStatus.delayMinutes > 0;
          return (
            <article
              key={t.trainNumber}
              className="bg-white border border-brand-border rounded-2xl shadow-card overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Header */}
                <div className="px-4 sm:px-5 py-3.5 bg-brand-surface/70 border-b border-gray-200 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="inline-block text-xs font-extrabold bg-brand-charcoal text-white px-2 py-0.5 rounded num-tabular">
                      #{t.trainNumber}
                    </span>
                    <h2 className="text-base sm:text-lg font-extrabold text-brand-charcoal mt-1.5 leading-snug">
                      {t.trainNameHi}
                    </h2>
                    <p className="text-xs text-gray-500">{t.trainName}</p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full shrink-0 border ${
                      isDelayed
                        ? 'bg-red-50 text-brand-breaking border-red-200'
                        : 'bg-brand-primary-light text-brand-primary border-brand-primary/25'
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                    {isDelayed ? `${t.liveStatus.delayMinutes} मिनट लेट` : 'On Time'}
                  </span>
                </div>

                {/* Route Timing Strip */}
                <div className="px-4 sm:px-5 py-4 space-y-3.5">
                  <div className="flex items-center justify-between gap-3 text-center">
                    <div className="text-left">
                      <p className="text-xl font-extrabold text-brand-charcoal num-tabular">
                        {t.route.departureTime}
                      </p>
                      <p className="text-xs font-bold text-brand-primary">{t.route.fromCode}</p>
                      <p className="text-[11px] text-gray-500">{t.route.fromName}</p>
                    </div>
                    <div className="flex-1 px-2">
                      <p className="text-[11px] font-bold text-gray-500 num-tabular">
                        {t.route.duration}
                      </p>
                      <div className="h-0.5 bg-gray-300 relative my-1.5 rounded-full">
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-brand-primary" />
                        <span className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-brand-breaking" />
                      </div>
                      <p className="text-[10.5px] text-gray-500">
                        {t.route.runningDays.join(', ')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-extrabold text-brand-charcoal num-tabular">
                        {t.route.arrivalTime}
                      </p>
                      <p className="text-xs font-bold text-brand-primary">{t.route.toCode}</p>
                      <p className="text-[11px] text-gray-500">{t.route.toName}</p>
                    </div>
                  </div>

                  {/* Current Station Live Note */}
                  <div className="bg-brand-surface rounded-lg px-3 py-2 text-xs text-gray-700 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <MapPin className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                      {t.liveStatus.currentStationName} ({t.liveStatus.currentStationCode}) • PF #{t.liveStatus.platformNumber}
                    </span>
                    <span className="text-gray-500">
                      अगला: {t.liveStatus.approachingStationName}
                    </span>
                  </div>

                  {/* Seat Availability & Fare Pills */}
                  <div className="flex flex-wrap gap-2">
                    {t.bookingInfo.classes.map((cls) => {
                      const avail = t.bookingInfo.availabilitySummary[cls] || 'N/A';
                      const fare = t.bookingInfo.baseFareINR[cls];
                      return (
                        <div
                          key={cls}
                          className={`rounded-lg border px-2.5 py-1.5 text-xs min-w-[78px] ${getAvailStyle(avail)}`}
                        >
                          <div className="flex items-center justify-between gap-2 font-extrabold">
                            <span>{cls}</span>
                            {fare && <span className="num-tabular text-[11px] opacity-85">₹{fare}</span>}
                          </div>
                          <p className="text-[11px] font-bold num-tabular mt-0.5">{avail}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Action Footer */}
              <div className="px-4 sm:px-5 py-3 bg-brand-surface/50 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleCopyAndBook(t.trainNumber)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-700 hover:text-brand-primary transition-colors"
                >
                  {copiedTrain === t.trainNumber ? (
                    <Check className="w-3.5 h-3.5 text-brand-primary" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copiedTrain === t.trainNumber ? 'नंबर कॉपी हुआ!' : `Copy #${t.trainNumber}`}
                </button>
                <a
                  href={t.bookingInfo.irctcBookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleCopyAndBook(t.trainNumber)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-brand-primary hover:bg-brand-primary-dark text-white text-xs font-bold transition-colors"
                >
                  Book on IRCTC <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      <AdSlot variant="banner" />

      {/* API / Indicative Notice */}
      <div className="bg-amber-50 border border-amber-300 border-l-4 border-l-amber-500 rounded-xl p-4 flex items-start gap-2.5 text-sm text-amber-950">
        <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed text-amber-900">
          <strong>सूचना:</strong> ऊपर दिखाई गई ट्रेन स्थिति एवं सीट उपलब्धता सांकेतिक (Indicative Demo) डेटा है। लाइव PNR व टिकट बुकिंग के लिए कृपया आधिकारिक IRCTC पोर्टल पर पुष्टि करें। (Live GPS/PNR API integration-ready: <code>RailRadar</code> / <code>RailCore</code> / <code>RailKit</code> / <code>APIclub</code>)
        </p>
      </div>
    </div>
  );
}
