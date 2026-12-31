import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Sparkles,
  Sun,
  Moon,
  Search,
  AlertTriangle,
  Compass,
  Layers,
  BookOpen,
  X,
} from 'lucide-react';
import rashifalData from '../data/rashifal2027.json';
import { usePageMeta } from '../utils/seo';
import AdSlot from '../components/AdSlot';

const ELEMENTS = ['सभी', 'अग्नि', 'पृथ्वी', 'वायु', 'जल'];
const TABS = [
  { id: 'vedic', label: 'वैदिक राशिफल' },
  { id: 'tarot', label: 'टैरो 2027' },
  { id: 'tip', label: 'वर्षफल व सलाह' },
];

function RashiCard({ sign, onOpenModal }) {
  const [tab, setTab] = useState('vedic');

  return (
    <article className="bg-white border border-brand-border hover:border-brand-primary/50 rounded-2xl shadow-card hover:shadow-card-hover transition-all flex flex-col justify-between overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3.5 bg-gradient-to-r from-brand-primary-light/70 to-white border-b border-gray-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            aria-hidden="true"
            className="w-10 h-10 rounded-xl bg-brand-primary text-white text-xl flex items-center justify-center shrink-0 shadow-sm"
          >
            {sign.symbol}
          </span>
          <div className="min-w-0">
            <h3 className="text-lg font-extrabold text-brand-charcoal leading-tight">
              {sign.name_hi}{' '}
              <span className="text-xs font-semibold text-gray-500">({sign.name_en})</span>
            </h3>
            <p className="text-[11.5px] font-semibold text-gray-500">
              तत्व: {sign.element_hi} • स्वामी: {sign.ruler_hi}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onOpenModal(sign)}
          className="text-[11.5px] font-bold text-brand-primary hover:underline shrink-0"
        >
          विस्तार से
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="px-3 pt-2.5 bg-white">
        <div
          role="tablist"
          aria-label={`${sign.name_hi} राशिफल टैब`}
          className="grid grid-cols-3 gap-1 bg-brand-surface p-1 rounded-lg"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`py-1.5 px-1 rounded-md text-[11px] sm:text-[11.5px] font-bold transition-colors whitespace-nowrap ${
                tab === t.id
                  ? 'bg-brand-primary text-white shadow-sm'
                  : 'text-gray-600 hover:text-brand-primary'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-4 flex-1 text-[13.5px] text-gray-700 leading-relaxed min-h-[175px]">
        {tab === 'vedic' && (
          <div className="space-y-2 animate-fade-in">
            <p className="font-medium text-brand-charcoal">{sign.vedic.overview}</p>
            <p className="text-xs text-gray-600">
              <strong className="text-brand-primary">करियर:</strong> {sign.vedic.career}
            </p>
            <p className="text-xs text-gray-600">
              <strong className="text-brand-primary">वित्त:</strong> {sign.vedic.finance}
            </p>
          </div>
        )}

        {tab === 'tarot' && (
          <div className="space-y-2.5 animate-fade-in">
            <div className="flex flex-wrap gap-1.5">
              {sign.tarot.cards.map((card) => (
                <span
                  key={card}
                  className="text-[11px] font-extrabold bg-brand-charcoal text-amber-200 px-2.5 py-0.5 rounded-full"
                >
                  {card}
                </span>
              ))}
            </div>
            <p className="text-xs font-extrabold text-brand-primary">
              थीम: {sign.tarot.theme}
            </p>
            <p className="text-[13px] text-gray-700">{sign.tarot.guidance}</p>
          </div>
        )}

        {tab === 'tip' && (
          <div className="space-y-2.5 animate-fade-in">
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-xs text-amber-950 font-medium">
              <strong className="block text-amber-900 mb-0.5">वर्षफल सलाह:</strong>
              {sign.varshaphal_tip}
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11.5px]">
              <div className="bg-brand-surface rounded-md px-2.5 py-1.5">
                <span className="text-gray-500">शुभ रंग: </span>
                <strong className="text-gray-900">{sign.lucky_focus.color}</strong>
              </div>
              <div className="bg-brand-surface rounded-md px-2.5 py-1.5 num-tabular">
                <span className="text-gray-500">शुभ अंक: </span>
                <strong className="text-gray-900">{sign.lucky_focus.number}</strong>
              </div>
              <div className="bg-brand-surface rounded-md px-2.5 py-1.5">
                <span className="text-gray-500">शुभ दिन: </span>
                <strong className="text-gray-900">{sign.lucky_focus.day}</strong>
              </div>
              <div className="bg-brand-surface rounded-md px-2.5 py-1.5">
                <span className="text-gray-500">दिशा: </span>
                <strong className="text-gray-900">{sign.lucky_focus.direction}</strong>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Attribution */}
      <div className="px-4 py-2 bg-brand-surface/70 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
        <span className="font-semibold">{rashifalData.author}</span>
        <button
          type="button"
          onClick={() => onOpenModal(sign)}
          className="font-bold text-brand-primary hover:underline"
        >
          पूरा वर्षफल 2027 →
        </button>
      </div>
    </article>
  );
}

function RashiDetailModal({ sign, onClose }) {
  const [tab, setTab] = useState('vedic');
  if (!sign) return null;

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${sign.name_hi} वार्षिक राशिफल 2027`}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-gray-200 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-brand-charcoal text-white px-5 py-4 flex items-center justify-between gap-3 sticky top-0">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-xl bg-brand-primary text-white text-2xl flex items-center justify-center">
              {sign.symbol}
            </span>
            <div>
              <h2 className="text-xl font-extrabold">
                {sign.name_hi} ({sign.name_en}) राशिफल 2027
              </h2>
              <p className="text-xs text-emerald-300">
                तत्व: {sign.element_hi} • स्वामी ग्रह: {sign.ruler_hi} • लेखक: {rashifalData.author}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-3 gap-1.5 bg-brand-surface p-1 rounded-xl">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`py-2 px-2 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
                  tab === t.id
                    ? 'bg-brand-primary text-white shadow-sm'
                    : 'text-gray-700 hover:text-brand-primary'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'vedic' && (
            <div className="space-y-3 text-sm sm:text-[15px] text-gray-800 leading-relaxed">
              <p className="font-semibold text-brand-charcoal">{sign.vedic.overview}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="bg-brand-surface rounded-xl p-3.5">
                  <h3 className="text-xs font-extrabold text-brand-primary mb-1">करियर व व्यापार</h3>
                  <p className="text-[13.5px]">{sign.vedic.career}</p>
                </div>
                <div className="bg-brand-surface rounded-xl p-3.5">
                  <h3 className="text-xs font-extrabold text-brand-primary mb-1">आर्थिक स्थिति</h3>
                  <p className="text-[13.5px]">{sign.vedic.finance}</p>
                </div>
                <div className="bg-brand-surface rounded-xl p-3.5 sm:col-span-2">
                  <h3 className="text-xs font-extrabold text-brand-primary mb-1">स्वास्थ्य व दिनचर्या</h3>
                  <p className="text-[13.5px]">{sign.vedic.health}</p>
                </div>
              </div>
            </div>
          )}

          {tab === 'tarot' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {sign.tarot.cards.map((card) => (
                  <span
                    key={card}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-charcoal text-amber-200 text-xs font-extrabold"
                  >
                    <Layers className="w-3.5 h-3.5" /> {card}
                  </span>
                ))}
              </div>
              <div className="bg-brand-primary-light/70 border border-brand-primary/20 rounded-xl p-4">
                <p className="text-sm font-extrabold text-brand-primary mb-1">
                  मुख्य थीम: {sign.tarot.theme}
                </p>
                <p className="text-sm text-gray-800 leading-relaxed">{sign.tarot.guidance}</p>
              </div>
            </div>
          )}

          {tab === 'tip' && (
            <div className="space-y-4">
              <div className="bg-amber-50 border border-amber-300 border-l-4 border-l-amber-500 rounded-xl p-4 text-sm text-amber-950">
                <p className="font-extrabold mb-1">2027 वर्षफल व व्यावहारिक सलाह</p>
                <p className="leading-relaxed">{sign.varshaphal_tip}</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-brand-surface rounded-xl p-3 text-center">
                  <p className="text-gray-500">शुभ रंग</p>
                  <p className="font-extrabold text-gray-900 mt-0.5">{sign.lucky_focus.color}</p>
                </div>
                <div className="bg-brand-surface rounded-xl p-3 text-center num-tabular">
                  <p className="text-gray-500">शुभ अंक</p>
                  <p className="font-extrabold text-gray-900 mt-0.5">{sign.lucky_focus.number}</p>
                </div>
                <div className="bg-brand-surface rounded-xl p-3 text-center">
                  <p className="text-gray-500">शुभ दिन</p>
                  <p className="font-extrabold text-gray-900 mt-0.5">{sign.lucky_focus.day}</p>
                </div>
                <div className="bg-brand-surface rounded-xl p-3 text-center">
                  <p className="text-gray-500">शुभ दिशा</p>
                  <p className="font-extrabold text-gray-900 mt-0.5">{sign.lucky_focus.direction}</p>
                </div>
              </div>
            </div>
          )}

          <p className="text-xs text-gray-500 border-t border-gray-100 pt-3 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
            {rashifalData.disclaimer_hi}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function RashifalPage() {
  const [query, setQuery] = useState('');
  const [element, setElement] = useState('सभी');
  const [activeSign, setActiveSign] = useState(null);

  usePageMeta({
    title: 'वार्षिक राशिफल 2027 — मेष से मीन, टैरो व ग्रह गोचर',
    description:
      'राशिफल 2027: शनि, बृहस्पति, राहु-केतु गोचर, 2027 के 5 ग्रहण (2 अगस्त आंशिक सूर्य ग्रहण), अंक ज्योतिष 11/2 और सभी 12 राशियों का वैदिक व टैरो वर्षफल।',
    canonicalPath: '/rashifal/2027',
  });

  const filteredSigns = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rashifalData.signs.filter((s) => {
      const elOk = element === 'सभी' || s.element_hi === element;
      const qOk =
        !q ||
        s.name_hi.toLowerCase().includes(q) ||
        s.name_en.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q) ||
        s.ruler_hi.toLowerCase().includes(q);
      return elOk && qOk;
    });
  }, [query, element]);

  return (
    <div className="max-w-[1320px] mx-auto px-3 sm:px-4 py-5 sm:py-7 space-y-6">
      {/* Breadcrumbs */}
      <nav aria-label="ब्रेडक्रम्ब" className="flex items-center gap-1.5 text-xs sm:text-[13px] text-gray-500">
        <Link to="/" className="hover:text-brand-primary font-medium">
          होम
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-bold text-brand-primary">राशिफल 2027</span>
      </nav>

      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-brand-charcoal via-[#142921] to-brand-primary text-white rounded-2xl p-5 sm:p-8 shadow-card border-b-4 border-brand-primary">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-white/15 border border-white/25 px-3 py-1 rounded-full text-amber-200">
              <Sparkles className="w-3.5 h-3.5" />
              वैदिक • टैरो • अंक ज्योतिष 2027
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
              {rashifalData.title_hi}
            </h1>
            <p className="text-sm sm:text-base text-emerald-100 leading-relaxed">
              मेष से मीन तक सभी 12 राशियों का वार्षिक भविष्यफल, प्रमुख ग्रह गोचर (शनि, बृहस्पति, राहु-केतु), 2027 के 5 ग्रहण और अंक ज्योतिष वर्ष {rashifalData.numerology.universal_year}।
            </p>
            <p className="text-xs text-gray-300 flex flex-wrap items-center gap-3">
              <span>लेखक: <strong className="text-white">{rashifalData.author}</strong> • अपडेट: 1 जनवरी 2027</span>
              <Link
                to="/panchang"
                className="inline-flex items-center gap-1 bg-brand-breaking hover:bg-brand-breaking-dark text-white font-bold px-3 py-1 rounded-full transition-colors"
              >
                आज का पंचांग व शुभ मुहूर्त →
              </Link>
            </p>
          </div>

          {/* Numerology Universal Year Card */}
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 sm:p-5 text-center shrink-0 min-w-[220px]">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
              Universal Year
            </p>
            <p className="text-4xl font-extrabold text-white num-tabular mt-1">
              {rashifalData.numerology.universal_year}
            </p>
            <p className="text-xs text-emerald-100 mt-1 num-tabular">
              {rashifalData.numerology.formula}
            </p>
            <p className="text-[11.5px] text-gray-200 mt-1.5">सहयोग • संतुलन • अंतर्ज्ञान</p>
          </div>
        </div>
      </section>

      {/* Major 2027 Planetary Transits & 5 Eclipses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Transits */}
        <section className="lg:col-span-7 bg-white border border-brand-border rounded-2xl shadow-card p-5 space-y-4">
          <h2 className="text-lg sm:text-xl font-extrabold text-brand-primary flex items-center gap-2">
            <Compass className="w-5 h-5" />
            2027 के प्रमुख ग्रह गोचर
          </h2>
          <div className="space-y-3">
            {rashifalData.transits.map((tr) => (
              <div
                key={tr.id}
                className="bg-brand-surface/70 border border-gray-200 rounded-xl p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h3 className="text-sm sm:text-[15px] font-extrabold text-brand-charcoal">
                    {tr.planet_hi}
                  </h3>
                  <span className="text-[11px] font-bold bg-brand-primary-light text-brand-primary px-2 py-0.5 rounded-full">
                    {tr.period}
                  </span>
                </div>
                <p className="text-[13px] text-gray-700 leading-relaxed">{tr.summary_hi}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-600 bg-brand-primary-light/50 rounded-lg p-3 leading-relaxed">
            <strong>{rashifalData.numerology.title_hi}:</strong> {rashifalData.numerology.summary_hi}
          </p>
        </section>

        {/* 5 Eclipses Highlighting Aug 2 Partial Solar Eclipse in India */}
        <section className="lg:col-span-5 bg-white border border-brand-border rounded-2xl shadow-card p-5 space-y-3.5">
          <h2 className="text-lg sm:text-xl font-extrabold text-brand-charcoal flex items-center gap-2">
            <Sun className="w-5 h-5 text-brand-breaking" />
            2027 के 5 ग्रहण
          </h2>
          <ul className="space-y-2.5">
            {rashifalData.eclipses.map((ec) => (
              <li
                key={ec.id}
                className={`rounded-xl p-3 border text-sm ${
                  ec.highlight
                    ? 'bg-red-50 border-brand-breaking/50 border-l-4 border-l-brand-breaking'
                    : 'bg-brand-surface/60 border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-brand-charcoal num-tabular flex items-center gap-1.5">
                    {ec.type_hi.includes('सूर्य') ? (
                      <Sun className={`w-4 h-4 ${ec.highlight ? 'text-brand-breaking' : 'text-amber-500'}`} />
                    ) : (
                      <Moon className="w-4 h-4 text-indigo-600" />
                    )}
                    {ec.date_hi}
                  </span>
                  {ec.highlight && (
                    <span className="text-[10.5px] font-extrabold bg-brand-breaking text-white px-2 py-0.5 rounded-full">
                      भारत में दृश्य
                    </span>
                  )}
                </div>
                <p className="text-xs font-bold text-gray-800 mt-0.5">{ec.type_hi}</p>
                <p className={`text-[11.5px] mt-0.5 ${ec.highlight ? 'text-brand-breaking font-semibold' : 'text-gray-500'}`}>
                  {ec.india_visibility}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Filter Bar for 12 Rashis */}
      <section className="bg-white border border-brand-border rounded-xl shadow-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-gray-500 mr-1">तत्व फ़िल्टर:</span>
          {ELEMENTS.map((el) => (
            <button
              key={el}
              type="button"
              onClick={() => setElement(el)}
              className={`px-3 py-1 rounded-full text-xs sm:text-[13px] font-bold border transition-colors ${
                element === el
                  ? 'bg-brand-primary text-white border-brand-primary'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-brand-primary'
              }`}
            >
              {el}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="राशि खोजें (जैसे मेष, Aries)..."
            className="w-full h-9 pl-9 pr-3 text-sm bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
          />
        </div>
      </section>

      {/* 12 Rashi Grid */}
      <section aria-label="12 राशियों का वार्षिक राशिफल">
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-xl font-extrabold text-brand-primary flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            12 राशियों का राशिफल 2027 ({filteredSigns.length})
          </h2>
          <span className="text-xs text-gray-500 hidden sm:inline">
            हर कार्ड के अंदर वैदिक, टैरो व सलाह टैब बदलें
          </span>
        </div>

        {filteredSigns.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {filteredSigns.map((sign) => (
              <RashiCard key={sign.id} sign={sign} onOpenModal={setActiveSign} />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-brand-border rounded-xl p-8 text-center text-sm text-gray-600">
            कोई राशि नहीं मिली। कृपया दूसरा नाम खोजें।
          </div>
        )}
      </section>

      <AdSlot variant="banner" />

      {/* Editorial Disclaimer Banner */}
      <section
        aria-label="संपादकीय अस्वीकरण"
        className="bg-amber-50 border border-amber-300 border-l-4 border-l-amber-500 rounded-xl p-4 sm:p-5 flex items-start gap-2.5 text-sm text-amber-950"
      >
        <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <p className="font-extrabold">अस्वीकरण (Editorial Disclaimer)</p>
          <p className="mt-0.5 text-amber-900">{rashifalData.disclaimer_hi}</p>
        </div>
      </section>

      <RashiDetailModal sign={activeSign} onClose={() => setActiveSign(null)} />
    </div>
  );
}
