import React from 'react';
import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';
import { BREAKING_TICKER } from '../data/articles';
import stateBatches from '../data/stateBatches.json';

export default function Ticker() {
  const batchBreaking = [];
  Object.entries(stateBatches.states || {}).forEach(([slug, items]) => {
    const label = stateBatches.state_labels?.[slug] || slug;
    items.forEach((it) => {
      if (it.status === 'verified_brief' && batchBreaking.length < 4) {
        batchBreaking.push({
          id: `tb-${it.id}`,
          text: `${label}: ${it.headline_hi}`,
          time: 'LIVE',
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

  // Duplicate for seamless TV-style infinite horizontal marquee
  const items = [...combined, ...combined];

  return (
    <div
      className="relative bg-gradient-to-r from-[#9A3412] via-[#EA580C] to-[#C2410C] text-white border-b border-[#7C2D12]/60 shadow-[0_3px_12px_rgba(234,88,12,0.28)] ticker-wrapper overflow-hidden"
      role="region"
      aria-label="ब्रेकिंग न्यूज़ लाइव टिकर"
    >
      {/* Subtle glossy top highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-amber-200/70 to-transparent"
      />
      <div className="max-w-[1320px] mx-auto px-2 sm:px-4 h-10 flex items-center gap-2.5 sm:gap-3 overflow-hidden">
        {/* Angled Glossy Broadcast Badge */}
        <div className="live-sheen relative inline-flex items-center gap-1.5 bg-gradient-to-b from-white to-amber-50 text-[#C2410C] px-2.5 sm:px-3 py-1 rounded-md text-[11.5px] sm:text-[12px] font-extrabold whitespace-nowrap shrink-0 shadow-[0_2px_8px_rgba(0,0,0,0.22)] ring-1 ring-white/80">
          <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#EA580C] opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#C2410C]" />
          </span>
          <Zap className="w-3.5 h-3.5 fill-[#EA580C] text-[#EA580C] shrink-0 hidden sm:inline" />
          <span className="tracking-wide">ब्रेकिंग न्यूज़</span>
        </div>

        {/* Continuous TV-style Scrolling Marquee (pauses on hover/touch) */}
        <div className="relative flex-1 overflow-hidden ticker-fade-mask">
          <div className="ticker-track items-center gap-8">
            {items.map((item, idx) => (
              <Link
                key={`${item.id}-${idx}`}
                to={item.to}
                className="inline-flex items-center gap-2.5 text-[13.5px] sm:text-[14px] font-semibold text-white hover:text-amber-100 whitespace-nowrap transition-colors drop-shadow-[0_1px_1px_rgba(0,0,0,0.22)]"
              >
                <span className="text-amber-200 text-[10px] leading-none shrink-0" aria-hidden="true">
                  ◆
                </span>
                <span>{item.text}</span>
                <span
                  className="text-[10.5px] text-amber-100 font-bold bg-black/25 border border-white/20 px-1.5 py-0.5 rounded-full backdrop-blur-sm notranslate"
                  translate="no"
                >
                  Vayuora™
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
