import React, { useState } from 'react';
import { ExternalLink, Radio, Clock } from 'lucide-react';
import liveFeed from '../data/liveFeed.json';

const TABS = [
  { key: 'national', label: 'राष्ट्रीय' },
  { key: 'jharkhand', label: 'झारखंड' },
  { key: 'uttar-pradesh', label: 'उत्तर प्रदेश' },
  { key: 'bihar', label: 'बिहार' },
  { key: 'delhi', label: 'दिल्ली' },
  { key: 'maharashtra', label: 'महाराष्ट्र' },
  { key: 'politics', label: 'राजनीति' },
  { key: 'business', label: 'व्यापार' },
  { key: 'sports', label: 'खेल' },
  { key: 'entertainment', label: 'मनोरंजन' },
  { key: 'international', label: 'विश्व' },
];

export function formatISTTimestamp(iso) {
  if (!iso) return 'अभी अपडेट';
  try {
    return (
      new Intl.DateTimeFormat('hi-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Kolkata',
      }).format(new Date(iso)) + ' IST'
    );
  } catch {
    return 'अभी अपडेट';
  }
}

export default function LiveFeedPanel() {
  const [activeTab, setActiveTab] = useState('national');
  const items = (liveFeed.categories?.[activeTab] || []).slice(0, 9);
  const lastUpdated = formatISTTimestamp(liveFeed.updatedAt);

  return (
    <section
      aria-label="ऑटो-अपडेट लाइव न्यूज़ वायर"
      className="bg-white border border-brand-border rounded-2xl shadow-card p-4 sm:p-6 space-y-4"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-100">
        <div>
          <h2 className="text-[19px] sm:text-[22px] font-extrabold text-brand-primary flex items-center gap-2">
            <Radio className="w-5 h-5 text-brand-breaking animate-pulse shrink-0" />
            लाइव न्यूज़ वायर (हर 15 मिनट में ऑटो-अपडेट)
          </h2>
          <p className="text-xs text-gray-500 mt-0.5 flex flex-wrap items-center gap-1.5 num-tabular">
            <Clock className="w-3.5 h-3.5" />
            <span>अंतिम अपडेट: <strong>{lastUpdated}</strong></span>
            <span className="text-gray-300">•</span>
            <span>मूल प्रकाशक क्रेडिट व डायरेक्ट लिंक सहित</span>
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-white bg-brand-breaking px-2.5 py-1 rounded-full self-start sm:self-auto shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
          AUTO LIVE • {liveFeed.totalItems || 0} HEADLINES
        </span>
      </div>

      {/* Category & State Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label="लाइव समाचार श्रेणियां">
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

      {/* Headlines Grid (Attribution + Outbound Link Only — Copyright Safe) */}
      {items.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {items.map((item, idx) => (
            <a
              key={`${activeTab}-${idx}`}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-brand-surface/55 hover:bg-white border border-gray-200 hover:border-brand-primary/50 rounded-xl p-3.5 transition-all flex flex-col justify-between gap-2.5 hover:shadow-card"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-extrabold text-brand-primary bg-brand-primary-light px-2 py-0.5 rounded truncate max-w-[160px] notranslate" translate="no">
                    {item.source}
                  </span>
                  <span className="text-gray-500 font-semibold num-tabular shrink-0">
                    {formatISTTimestamp(item.pubDate)}
                  </span>
                </div>
                <h3 className="text-[14.5px] font-bold text-brand-charcoal group-hover:text-brand-primary leading-snug line-clamp-3">
                  {item.title}
                </h3>
              </div>
              <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-brand-breaking group-hover:underline">
                मूल स्रोत पर पढ़ें <ExternalLink className="w-3 h-3" />
              </span>
            </a>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500 py-6 text-center">
          इस श्रेणी के लिए अभी ताज़ा हेडलाइंस लोड हो रही हैं।
        </p>
      )}
    </section>
  );
}
