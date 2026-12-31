import React from 'react';
import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';
import { BREAKING_TICKER } from '../data/articles';
import stateBatches from '../data/stateBatches.json';

export default function Ticker() {
  // Strictly Vayuora Media's own breaking headlines & verified state dispatches
  // (ZERO third-party private news outlets like BBC, Jagran, AajTak, etc.)
  const batchBreaking = [];
  Object.entries(stateBatches.states || {}).forEach(([slug, items]) => {
    const label = stateBatches.state_labels?.[slug] || slug;
    items.forEach((it) => {
      if (it.status === 'verified_brief' && batchBreaking.length < 4) {
        batchBreaking.push({
          id: `tb-${it.id}`,
          text: `${label}: ${it.headline_hi}`,
          time: 'Vayuora Media',
          to: `/national?state=${encodeURIComponent(label)}`,
        });
      }
    });
  });

  const combined = [
    ...BREAKING_TICKER.map((b) => ({
      id: b.id,
      text: b.text,
      time: b.time,
      to: b.to || `/article/${b.slug}`,
    })),
    ...batchBreaking,
  ];

  // Duplicate items for seamless infinite horizontal loop
  const items = [...combined, ...combined];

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
          <span>ब्रेकिंग न्यूज़</span>
        </div>

        {/* Scrolling headlines (pauses on hover/focus) */}
        <div className="relative flex-1 overflow-hidden">
          <div className="ticker-track items-center gap-8">
            {items.map((item, idx) => (
              <Link
                key={`${item.id}-${idx}`}
                to={item.to}
                className="inline-flex items-center gap-2.5 text-[13.5px] sm:text-[14px] font-medium text-white hover:text-amber-100 whitespace-nowrap transition-colors"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-200 shrink-0" aria-hidden="true" />
                <span>{item.text}</span>
                <span className="text-[11px] text-white/95 font-bold bg-black/20 px-1.5 py-0.5 rounded notranslate" translate="no">
                  Vayuora Media
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
