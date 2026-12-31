import React from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, ChevronRight } from 'lucide-react';
import { usePolling } from '../../hooks/usePolling';
import { fetchMarketIndices } from '../../services/liveData';

export default function MarketTicker() {
  // Poll every 30s against live /api/markets, pauses automatically when tab is hidden
  const { data, loading } = usePolling(fetchMarketIndices, 30000, []);

  const indices = data?.indices || [];
  const isOpen = data?.isOpen ?? false;
  const isLive = data?.isLive ?? false;

  return (
    <div
      role="region"
      aria-label="भारतीय शेयर बाज़ार लाइव टिकर"
      className="bg-brand-charcoal text-white border-b border-gray-800 ticker-wrapper"
    >
      <div className="max-w-[1320px] mx-auto px-3 sm:px-4 h-9 flex items-center gap-2.5 sm:gap-3 overflow-hidden">
        {/* Market Status Pill */}
        <Link
          to="/markets"
          className="inline-flex items-center gap-1.5 text-[11px] sm:text-[11.5px] font-bold px-2 py-0.5 rounded bg-white/10 hover:bg-white/15 border border-white/15 whitespace-nowrap shrink-0 transition-colors"
        >
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              isOpen && isLive
                ? 'bg-emerald-400 animate-pulse'
                : isLive
                  ? 'bg-amber-400'
                  : 'bg-gray-400'
            }`}
            aria-hidden="true"
          />
          <span className="hidden xs:inline sm:inline">
            {isOpen && isLive ? 'Market Live' : isLive ? 'Live Close • 31 दिसं' : 'Market Closed'}
          </span>
          <span className="sm:hidden">{isOpen && isLive ? 'LIVE' : 'अंतिम भाव'}</span>
        </Link>

        {/* Scrollable on 390px mobile, smooth ticker loop on desktop */}
        {loading && !indices.length ? (
          <div className="flex items-center gap-4 flex-1 overflow-hidden">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-4 w-32 bg-white/10 rounded animate-pulse shrink-0" />
            ))}
          </div>
        ) : (
          <div className="flex-1 overflow-x-auto no-scrollbar">
            <div className="flex items-center gap-4 sm:gap-6 w-max market-ticker-track">
              {[...indices, ...indices].map((item, idx) => {
                const up = item.change >= 0;
                // Hide duplicates on mobile scroll view so users don't swipe duplicates
                const isDup = idx >= indices.length;
                return (
                  <Link
                    key={`${item.id}-${idx}`}
                    to="/markets"
                    className={`inline-flex items-center gap-1.5 text-[12px] sm:text-[12.5px] whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity ${
                      isDup ? 'hidden md:inline-flex' : 'inline-flex'
                    }`}
                  >
                    <span className="font-bold text-gray-200 tracking-wide">{item.symbol}</span>
                    <span className="font-extrabold text-white num-tabular">
                      {item.value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span
                      className={`inline-flex items-center gap-0.5 font-bold num-tabular text-[11.5px] px-1.5 py-0.2 rounded ${
                        up
                          ? 'text-emerald-300 bg-brand-primary/40'
                          : 'text-red-300 bg-brand-breaking/35'
                      }`}
                    >
                      {up ? (
                        <TrendingUp className="w-3 h-3 shrink-0" />
                      ) : (
                        <TrendingDown className="w-3 h-3 shrink-0" />
                      )}
                      {up ? '+' : ''}
                      {item.change.toFixed(2)} ({up ? '+' : ''}
                      {item.pct.toFixed(2)}%)
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Right Link to /markets */}
        <Link
          to="/markets"
          className="hidden sm:inline-flex items-center gap-0.5 text-[12px] font-bold text-emerald-300 hover:text-white whitespace-nowrap shrink-0 transition-colors"
        >
          <span>बाज़ार</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
