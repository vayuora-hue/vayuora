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
      className="relative bg-gradient-to-r from-[#09111F] via-[#111827] to-[#08261A] text-white border-b border-emerald-900/50 shadow-[0_2px_10px_rgba(0,0,0,0.2)] ticker-wrapper overflow-hidden"
    >
      {/* Subtle glossy emerald sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent"
      />
      <div className="max-w-[1320px] mx-auto px-2 sm:px-4 h-9 flex items-center gap-2.5 sm:gap-3 overflow-hidden">
        {/* Glossy Market Status Pill */}
        <Link
          to="/markets"
          className="live-sheen inline-flex items-center gap-1.5 text-[11px] sm:text-[11.5px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 whitespace-nowrap shrink-0 transition-colors backdrop-blur-sm"
        >
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              isOpen && isLive
                ? 'bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.9)]'
                : isLive
                  ? 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.7)]'
                  : 'bg-gray-400'
            }`}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">
            {isOpen && isLive ? 'Market Live' : isLive ? 'Live Close • 31 दिसं' : 'Market Closed'}
          </span>
          <span className="sm:hidden">{isOpen && isLive ? 'LIVE' : 'बाज़ार'}</span>
        </Link>

        {/* Continuous TV-style moving market ticker on BOTH desktop and mobile */}
        {loading && !indices.length ? (
          <div className="flex items-center gap-4 flex-1 overflow-hidden">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-4 w-32 bg-white/10 rounded animate-pulse shrink-0" />
            ))}
          </div>
        ) : (
          <div className="flex-1 overflow-hidden ticker-fade-mask">
            <div className="market-ticker-track items-center gap-5 sm:gap-7">
              {[...indices, ...indices].map((item, idx) => {
                const up = item.change >= 0;
                return (
                  <Link
                    key={`${item.id}-${idx}`}
                    to="/markets"
                    className="inline-flex items-center gap-2 text-[12px] sm:text-[12.5px] whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
                  >
                    <span className="font-bold text-gray-200 tracking-wide">{item.symbol}</span>
                    <span className="font-extrabold text-white num-tabular">
                      {item.value.toLocaleString('en-IN', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                    <span
                      className={`inline-flex items-center gap-0.5 font-bold num-tabular text-[11px] px-2 py-0.5 rounded-full border ${
                        up
                          ? 'text-emerald-200 bg-emerald-600/30 border-emerald-400/35'
                          : 'text-orange-200 bg-[#EA580C]/30 border-orange-400/35'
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
                    <span className="text-white/20 text-[10px]" aria-hidden="true">
                      |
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
