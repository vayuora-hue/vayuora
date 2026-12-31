import React, { useState } from 'react';
import { X, Clock, CheckCircle2, MessageCircle, Copy, Check, AlertCircle } from 'lucide-react';

const SEGMENT_META = {
  states: { label: 'राज्य', badgeBg: '#E8F3EC', badgeText: '#0D5C34' },
  uts: { label: 'केंद्रशासित प्रदेश', badgeBg: '#EFF6FF', badgeText: '#1D4ED8' },
  geopolitics: { label: 'भू-राजनीति', badgeBg: '#FEF2F2', badgeText: '#D32F2F' },
};

function formatDateHi(iso) {
  if (iso === '2027-01-01') return '1 जनवरी 2027';
  return iso || '1 जनवरी 2027';
}

export function BriefModal({ brief, onClose }) {
  const [copied, setCopied] = useState(false);
  if (!brief) return null;

  const seg = SEGMENT_META[brief.segment] || SEGMENT_META.states;
  const shareText = encodeURIComponent(`${brief.headline_hi} — Vayuora Media`);
  const shareUrl = encodeURIComponent(
    typeof window !== 'undefined' ? window.location.href : 'https://www.vayuora.com'
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${brief.headline_hi}\n${brief.summary_hi}\n— Vayuora Media`);
    } catch {
      // ignore
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={brief.headline_hi}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-gray-200 animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-brand-charcoal text-white px-5 py-3.5 flex items-center justify-between gap-3 sticky top-0">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-extrabold px-2 py-0.5 rounded bg-brand-primary text-white">
              {brief.region_tag}
            </span>
            <span className="text-gray-300 num-tabular inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> {formatDateHi(brief.published_at)}
            </span>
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
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="text-xs font-extrabold px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: seg.badgeBg, color: seg.badgeText }}
            >
              {seg.label}
            </span>
            {brief.verification_status === 'wire_review_pending' && (
              <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                <AlertCircle className="w-3 h-3" /> संपादकीय वायर समीक्षा लंबित
              </span>
            )}
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-brand-charcoal leading-snug">
            {brief.headline_hi}
          </h2>

          {/* खास बातें Highlights Box */}
          <div className="bg-brand-primary-light/75 border border-brand-primary/25 border-l-4 border-l-brand-primary rounded-xl p-4">
            <h3 className="text-sm font-extrabold text-brand-primary mb-2">खास बातें</h3>
            <ul className="space-y-1.5 text-sm text-gray-800">
              {(brief.highlights_hi || []).map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-[15.5px] sm:text-base text-gray-700 leading-[1.8]">
            {brief.summary_hi}
          </p>

          <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-gray-600">
              लेखक: <strong className="text-brand-charcoal">{brief.author || 'Vayuora Media'}</strong> • <code>{brief.id}</code>
            </span>
            <div className="flex items-center gap-2">
              <a
                href={`https://wa.me/?text=${shareText}%20${shareUrl}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1EB857] text-white text-xs font-bold"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-300 bg-brand-surface hover:border-brand-primary text-xs font-bold text-gray-800"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-brand-primary" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'कॉपी हुआ' : 'कॉपी'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DailyBriefsGrid({ stories = [], columns = 3, showHighlights = true }) {
  const [activeBrief, setActiveBrief] = useState(null);

  const gridClass =
    columns === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  return (
    <>
      <div className={`grid ${gridClass} gap-4`}>
        {stories.map((brief) => {
          const seg = SEGMENT_META[brief.segment] || SEGMENT_META.states;
          return (
            <article
              key={brief.id}
              className="group bg-white border border-brand-border hover:border-brand-primary/60 rounded-xl shadow-card hover:shadow-card-hover transition-all p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span
                    className="text-[11px] font-extrabold px-2 py-0.5 rounded"
                    style={{ backgroundColor: seg.badgeBg, color: seg.badgeText }}
                  >
                    {brief.region_tag}
                  </span>
                  <span className="text-[11px] text-gray-500 font-semibold num-tabular">
                    {formatDateHi(brief.published_at)}
                  </span>
                </div>

                <h3 className="text-[15.5px] sm:text-[16px] font-extrabold text-brand-charcoal leading-snug group-hover:text-brand-primary transition-colors">
                  <button
                    type="button"
                    onClick={() => setActiveBrief(brief)}
                    className="text-left focus:outline-none"
                  >
                    {brief.headline_hi}
                  </button>
                </h3>

                {showHighlights && brief.highlights_hi?.length > 0 && (
                  <ul className="mt-2.5 bg-brand-surface/80 border-l-2 border-l-brand-primary rounded-r-lg px-3 py-2 space-y-1 text-[12.5px] text-gray-700">
                    {brief.highlights_hi.slice(0, 2).map((pt, idx) => (
                      <li key={idx} className="leading-snug line-clamp-2">
                        • {pt}
                      </li>
                    ))}
                  </ul>
                )}

                <p className="text-[13px] text-gray-600 mt-2.5 leading-relaxed line-clamp-2">
                  {brief.summary_hi}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-gray-600">
                  {brief.author || 'Vayuora Media'}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveBrief(brief)}
                  className="text-xs font-bold text-brand-primary hover:underline"
                >
                  खास बातें पढ़ें →
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <BriefModal brief={activeBrief} onClose={() => setActiveBrief(null)} />
    </>
  );
}
