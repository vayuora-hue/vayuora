import React from 'react';
import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';
import { BREAKING_TICKER } from '../data/articles';
import liveFeed from '../data/liveFeed.json';

export default function Ticker() {
  const liveItems = (liveFeed.categories?.national || []).slice(0, 6).map((item, idx) => ({
    id: `live-${idx}`,
    text: item.title,
    source: item.source,
    time: (() => {
      try {
        return (
          new Intl.DateTimeFormat('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: 'Asia/Kolkata',
          }).format(new Date(item.pubDate)) + ' IST'
        );
      } catch {
        return 'LIVE';
      }
    })(),
    externalLink: item.link,
  }));

  const sourceItems = liveItems.length >= 3 ? liveItems : BREAKING_TICKER;
  // Duplicate items for seamless infinite horizontal loop
  const items = [...sourceItems, ...sourceItems];

  return (
    <div
      className="bg-brand-breaking text-white border-b border-brand-breaking-dark ticker-wrapper"
      role="region"
      aria-label="ब्रेकिंग न्यूज़ टिकर"
    >
      <div className="max-w-[1320px] mx-auto px-3 sm:px-4 h-9 flex items-center gap-3 overflow-hidden">
        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 bg-white text-brand-breaking px-2.5 py-0.5 rounded text-[12px] font-extrabold whitespace-nowrap shrink-0 shadow-sm">
          <Zap className="w-3.5 h-3.5 fill-brand-breaking shrink-0" />
          <span>ताज़ा अपडेट्स</span>
        </div>

        {/* Scrolling headlines (pauses on hover/focus) */}
        <div className="relative flex-1 overflow-hidden">
          <div className="ticker-track items-center gap-8">
            {items.map((item, idx) =>
              item.externalLink ? (
                <a
                  key={`${item.id}-${idx}`}
                  href={item.externalLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 text-[13.5px] sm:text-[14px] font-medium text-white hover:text-amber-100 whitespace-nowrap transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-200 shrink-0" aria-hidden="true" />
                  <span>{item.text}</span>
                  <span className="text-[11px] text-white/90 font-semibold bg-black/20 px-1.5 py-0.5 rounded notranslate" translate="no">
                    {item.source}
                  </span>
                </a>
              ) : (
                <Link
                  key={`${item.id}-${idx}`}
                  to={`/article/${item.slug}`}
                  className="inline-flex items-center gap-2.5 text-[13.5px] sm:text-[14px] font-medium text-white hover:text-amber-100 whitespace-nowrap transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-200 shrink-0" aria-hidden="true" />
                  <span>{item.text}</span>
                  <span className="text-[11.5px] text-white/85 font-semibold num-tabular bg-black/15 px-1.5 py-0.5 rounded">
                    {item.time}
                  </span>
                </Link>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
