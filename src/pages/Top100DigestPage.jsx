import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Clock,
  User,
  CheckCircle2,
  Search,
  Copy,
  Check,
  MessageCircle,
  X,
} from 'lucide-react';
import digest from '../data/top100Jan2027.json';
import { usePageMeta } from '../utils/seo';
import PhotoWatermark from '../components/PhotoWatermark';
import AdSlot from '../components/AdSlot';

export default function Top100DigestPage() {
  const [query, setQuery] = useState('');
  const [activeCode, setActiveCode] = useState('ALL');
  const [copied, setCopied] = useState(false);

  usePageMeta({
    title: digest.metaTitle,
    description: digest.metaDescription,
    keywords: digest.keywords,
    canonicalPath: digest.canonicalPath,
  });

  const shareUrl =
    typeof window !== 'undefined'
      ? window.location.href
      : `https://www.vayuora.com${digest.canonicalPath}`;
  const shareText = encodeURIComponent(`${digest.title} — Vayuora™ Media`);
  const encodedUrl = encodeURIComponent(shareUrl);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // ignore clipboard errors
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    return digest.sections
      .filter((sec) => activeCode === 'ALL' || sec.code === activeCode)
      .map((sec) => ({
        ...sec,
        items: q
          ? sec.items.filter(
              (item) =>
                item.headline.toLowerCase().includes(q) ||
                item.text.toLowerCase().includes(q) ||
                String(item.no) === q
            )
          : sec.items,
      }))
      .filter((sec) => sec.items.length > 0);
  }, [query, activeCode]);

  const totalVisible = filteredSections.reduce((acc, s) => acc + s.items.length, 0);

  return (
    <div className="max-w-[1320px] mx-auto px-3 sm:px-4 py-5 sm:py-7">
      {/* Breadcrumbs */}
      <nav aria-label="ब्रेडक्रम्ब" className="flex flex-wrap items-center gap-1.5 text-xs sm:text-[13px] text-gray-500 mb-4">
        <Link to="/" className="hover:text-brand-primary font-medium">
          होम
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/national" className="hover:text-brand-primary font-medium">
          नेशनल व राज्य
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-gray-700">100 प्रमुख समाचार (1 जनवरी 2027)</span>
      </nav>

      {/* Dark Flagship Hero Banner */}
      <div className="bg-brand-charcoal text-white rounded-2xl overflow-hidden shadow-card mb-6 border border-gray-800">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 p-5 sm:p-8 space-y-3">
            <span className="inline-block text-[11px] font-extrabold tracking-wide text-orange-300 bg-orange-500/15 border border-orange-400/30 px-2.5 py-1 rounded-full">
              {digest.badge}
            </span>
            <h1 className="text-[24px] sm:text-[32px] lg:text-[36px] font-extrabold leading-[1.2] text-white">
              {digest.title}
            </h1>
            <p className="text-sm sm:text-base text-emerald-200 font-medium leading-relaxed">
              {digest.subtitle}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs sm:text-sm text-gray-300">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <User className="w-4 h-4 text-emerald-400" />
                {digest.author} ({digest.authorRole})
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 num-tabular">
                <Clock className="w-3.5 h-3.5 text-orange-400" />
                {digest.publishedAt}
              </span>
            </div>

            {/* Share row */}
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <a
                href={`https://wa.me/?text=${shareText}%20${encodedUrl}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#25D366] hover:bg-[#1EB857] text-white text-xs font-bold transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-[#1877F2] hover:bg-[#1465CE] text-white text-xs font-extrabold"
                aria-label="Facebook पर साझा करें"
              >
                f
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${shareText}&url=${encodedUrl}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-gray-700 hover:bg-black text-white text-xs font-extrabold"
                aria-label="X पर साझा करें"
              >
                𝕏
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className={`inline-flex items-center gap-1 px-3 h-8 rounded-md border text-xs font-bold transition-colors ${
                  copied
                    ? 'bg-emerald-900/60 border-emerald-400 text-emerald-200'
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'लिंक कॉपी हुआ' : 'लिंक कॉपी'}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative aspect-[16/10] lg:aspect-auto lg:h-full min-h-[210px] bg-gray-900">
            <img
              src={digest.image}
              alt={digest.title}
              className="w-full h-full object-cover"
            />
            <PhotoWatermark variant={digest.watermarkVariant || 'badge'} size="md" />
            <div className="absolute bottom-1.5 left-2 text-[10px] text-white/90 bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded">
              फ़ोटो:{' '}
              <a
                href={digest.imageSource}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-emerald-300"
              >
                {digest.imageCredit}
              </a>{' '}
              ({digest.imageLicense})
            </div>
          </div>
        </div>
      </div>

      {/* Highlights Box */}
      <div className="bg-brand-primary-light/70 border border-brand-primary/25 border-l-4 border-l-brand-primary rounded-xl p-4 sm:p-5 mb-6">
        <h2 className="text-[16px] sm:text-[17px] font-extrabold text-brand-primary mb-2.5">
          इस संकलन की खास बातें (At a Glance)
        </h2>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[14px] sm:text-[15px] text-gray-800">
          {digest.highlights.map((pt, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0 mt-1" />
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Sticky Filter & Instant Search Bar */}
      <div className="bg-white border border-brand-border rounded-xl shadow-card p-3.5 sm:p-4 mb-6 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="100 खबरों में खोजें (जैसे: रांची, आरबीआई, क्रिप्टो, 53)..."
              aria-label="100 खबरों में खोजें"
              className="w-full h-10 pl-9 pr-8 text-sm bg-brand-surface border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="खोज साफ़ करें"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <span className="text-xs font-bold text-gray-600 bg-brand-surface px-3 py-1.5 rounded-full num-tabular self-start sm:self-auto">
            दिख रही हैं: <strong className="text-brand-primary">{totalVisible}</strong> / 100 खबरें
          </span>
        </div>

        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveCode('ALL')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
              activeCode === 'ALL'
                ? 'bg-brand-primary text-white'
                : 'bg-brand-surface text-gray-700 hover:bg-brand-primary-light hover:text-brand-primary'
            }`}
          >
            सभी 100 खबरें
          </button>
          {digest.sections.map((sec) => (
            <button
              key={sec.code}
              type="button"
              onClick={() => setActiveCode(sec.code)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
                activeCode === sec.code
                  ? 'bg-brand-primary text-white'
                  : 'bg-brand-surface text-gray-700 hover:bg-brand-primary-light hover:text-brand-primary'
              }`}
            >
              {sec.code}. {sec.shortTitle}
            </button>
          ))}
        </div>
      </div>

      {/* Sections A–H */}
      <div className="space-y-6">
        {filteredSections.length === 0 ? (
          <div className="bg-white border border-brand-border rounded-xl p-10 text-center text-gray-600">
            आपकी खोज के लिए कोई खबर नहीं मिली। कृपया अलग कीवर्ड आज़माएं।
          </div>
        ) : (
          filteredSections.map((sec, sIdx) => (
            <React.Fragment key={sec.id}>
              <section
                id={sec.id}
                className="bg-white border border-brand-border rounded-xl shadow-card overflow-hidden"
              >
                <div
                  className={`px-4 sm:px-6 py-3 flex items-center justify-between gap-2 text-white ${
                    sIdx % 2 === 0 ? 'bg-brand-primary' : 'bg-brand-charcoal'
                  }`}
                >
                  <h2 className="text-[16px] sm:text-[18px] font-extrabold leading-snug">
                    {sec.code}. {sec.title}
                  </h2>
                  <span className="text-xs font-bold bg-white/15 px-2.5 py-0.5 rounded-full num-tabular shrink-0">
                    {sec.items.length}
                  </span>
                </div>

                <ol className="divide-y divide-gray-100 grid grid-cols-1 md:grid-cols-2 md:divide-y-0">
                  {sec.items.map((item) => (
                    <li
                      key={item.no}
                      className="p-3.5 sm:p-4 border-b border-gray-100 md:odd:border-r md:border-gray-100 hover:bg-brand-surface/60 transition-colors flex items-start gap-3"
                    >
                      <span className="w-7 h-7 rounded-lg bg-brand-primary-light text-brand-primary text-xs font-extrabold flex items-center justify-center shrink-0 num-tabular mt-0.5">
                        {item.no}
                      </span>
                      <p className="text-[14px] sm:text-[14.5px] leading-relaxed text-gray-800">
                        <strong className="font-extrabold text-brand-charcoal">{item.headline}:</strong>{' '}
                        {item.text}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>

              {(sIdx === 2 || sIdx === 5) && <AdSlot variant="inArticle" className="my-2" />}
            </React.Fragment>
          ))
        )}
      </div>

      {/* Attribution note */}
      <div className="mt-6 bg-brand-surface border border-gray-200 rounded-xl p-4 text-xs sm:text-[13px] text-gray-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <p>
          <strong>संपादन एवं संकलन:</strong> Vayuora™ Media न्यूज़ रूम, रांची, झारखंड। सभी अपडेट्स तथ्यपरक और संक्षिप्त संपादकीय रूप में प्रस्तुत किए गए हैं।
        </p>
        <Link to="/national" className="font-bold text-brand-primary hover:underline whitespace-nowrap">
          अन्य राज्य रिपोर्ट्स देखें →
        </Link>
      </div>
    </div>
  );
}
