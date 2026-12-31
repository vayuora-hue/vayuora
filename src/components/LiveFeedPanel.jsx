import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Radio, Clock, ArrowRight } from 'lucide-react';
import { ARTICLES } from '../data/articles';
import dailyBriefs from '../data/dailyBriefs.json';
import stateBatches from '../data/stateBatches.json';

const TABS = [
  { key: 'all', label: 'सभी' },
  { key: 'jharkhand', label: 'झारखंड' },
  { key: 'bihar', label: 'बिहार' },
  { key: 'madhya-pradesh', label: 'मध्य प्रदेश' },
  { key: 'maharashtra', label: 'महाराष्ट्र' },
  { key: 'karnataka', label: 'कर्नाटक' },
  { key: 'kerala', label: 'केरल' },
  { key: 'assam', label: 'असम' },
  { key: 'uts', label: 'UTs' },
  { key: 'geopolitics', label: 'विश्व' },
];

export function formatISTTimestamp(iso) {
  if (!iso) return '1 जन 2027 • IST';
  try {
    return (
      new Intl.DateTimeFormat('hi-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Kolkata',
      }).format(new Date(iso))
    );
  } catch {
    return '1 जन 2027';
  }
}

export default function LiveFeedPanel() {
  const [activeTab, setActiveTab] = useState('all');

  const allEntries = useMemo(() => {
    const out = [];
    // 1. Verified state dispatches (Vayuora Media only)
    Object.entries(stateBatches.states || {}).forEach(([slug, items]) => {
      const label = stateBatches.state_labels?.[slug] || slug;
      items.forEach((it) => {
        if (it.status === 'verified_brief') {
          out.push({
            id: it.id,
            key: slug,
            tag: label,
            title: it.headline_hi,
            summary: it.summary_hi,
            date: it.published_at || '2027-01-01',
            to: `/national?state=${encodeURIComponent(label)}`,
          });
        }
      });
    });

    // 2. Daily briefs UTs & Geopolitics
    (dailyBriefs.uts || []).slice(0, 6).forEach((u) => {
      out.push({
        id: u.id,
        key: 'uts',
        tag: u.region_tag,
        title: u.headline_hi,
        summary: u.summary_hi,
        date: u.published_at,
        to: '/states',
      });
    });
    (dailyBriefs.geopolitics || []).slice(0, 6).forEach((g) => {
      out.push({
        id: g.id,
        key: 'geopolitics',
        tag: g.region_tag,
        title: g.headline_hi,
        summary: g.summary_hi,
        date: g.published_at,
        to: '/international',
      });
    });

    // 3. Long-form Vayuora articles
    ARTICLES.slice(0, 6).forEach((a) => {
      out.push({
        id: a.id,
        key: a.category === 'local' ? 'jharkhand' : a.category,
        tag: a.categoryLabel,
        title: a.title,
        summary: a.summary,
        date: '2027-01-01',
        to: `/article/${a.slug}`,
      });
    });

    return out;
  }, []);

  const visibleItems = useMemo(() => {
    const list = activeTab === 'all' ? allEntries : allEntries.filter((x) => x.key === activeTab);
    return list.slice(0, 9);
  }, [activeTab, allEntries]);

  return (
    <section
      aria-label="Vayuora Media लाइव न्यूज़ डेस्क"
      className="bg-white border border-brand-border rounded-2xl shadow-card p-4 sm:p-6 space-y-4"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-100">
        <div>
          <h2 className="text-[19px] sm:text-[22px] font-extrabold text-brand-primary flex items-center gap-2">
            <Radio className="w-5 h-5 text-brand-breaking animate-pulse shrink-0" />
            Vayuora Media लाइव न्यूज़ डेस्क
          </h2>
          <p className="text-xs text-gray-500 mt-0.5 flex flex-wrap items-center gap-1.5 num-tabular">
            <Clock className="w-3.5 h-3.5" />
            <span>प्रस्तुति: <strong>Vayuora Media</strong></span>
            <span className="text-gray-300">•</span>
            <span>अपडेट: 1 जनवरी 2027</span>
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-white bg-brand-primary px-2.5 py-1 rounded-full self-start sm:self-auto shrink-0 notranslate" translate="no">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />
          VAYUORA MEDIA ONLY
        </span>
      </div>

      {/* Category & State Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1" role="tablist">
        {TABS.map((t) => {
          const active = activeTab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(t.key)}
              className={`px-3 py-1.5 rounded-full text-xs sm:text-[13px] font-bold border whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-brand-primary text-white border-brand-primary shadow-sm'
                  : 'bg-brand-surface text-gray-700 border-gray-200 hover:border-brand-primary hover:text-brand-primary'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Headlines Grid (100% Vayuora Media) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {visibleItems.map((item) => (
          <Link
            key={item.id}
            to={item.to}
            className="group bg-brand-surface/55 hover:bg-white border border-gray-200 hover:border-brand-primary/50 rounded-xl p-3.5 transition-all flex flex-col justify-between gap-2 hover:shadow-card"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-extrabold text-brand-primary bg-brand-primary-light px-2 py-0.5 rounded truncate max-w-[150px]">
                  {item.tag}
                </span>
                <span className="text-gray-500 font-semibold num-tabular shrink-0">
                  {item.date}
                </span>
              </div>
              <h3 className="text-[14.5px] font-bold text-brand-charcoal group-hover:text-brand-primary leading-snug line-clamp-2">
                {item.title}
              </h3>
              <p className="text-[12.5px] text-gray-600 line-clamp-2 leading-relaxed">
                {item.summary}
              </p>
            </div>
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
              <span className="font-bold text-gray-700 notranslate" translate="no">
                Vayuora Media
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-brand-breaking group-hover:underline">
                पूरी खबर <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
