import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Radio } from 'lucide-react';
import { usePolling } from '../../hooks/usePolling';
import { fetchLiveCricketScores } from '../../services/liveData';

export default function CricketScoreWidget({ wide = false }) {
  const [activeIdx, setActiveIdx] = useState(0);
  // Poll every 60s, pauses automatically when tab is hidden
  const { data, loading } = usePolling(fetchLiveCricketScores, 60000, []);

  const matches = data?.matches || [];
  const safeIdx = matches.length ? activeIdx % matches.length : 0;
  const match = matches[safeIdx];

  const handlePrev = () => {
    setActiveIdx((i) => (i - 1 + matches.length) % matches.length);
  };
  const handleNext = () => {
    setActiveIdx((i) => (i + 1) % matches.length);
  };

  return (
    <section
      aria-label="लाइव क्रिकेट स्कोर"
      className="bg-brand-charcoal text-white rounded-xl shadow-card border border-gray-800 overflow-hidden min-h-[196px] h-full flex flex-col justify-between"
    >
      {/* Top Broadcast Strip */}
      <div className="px-4 py-2.5 bg-gradient-to-r from-[#172030] to-brand-charcoal border-b border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {match?.isLive ? (
            <span className="inline-flex items-center gap-1 bg-brand-breaking text-white text-[10.5px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider shrink-0">
              <Radio className="w-3 h-3 animate-pulse" />
              LIVE
            </span>
          ) : (
            <span className="inline-block bg-brand-primary text-white text-[10.5px] font-bold px-2 py-0.5 rounded shrink-0">
              {match?.badgeLabel || 'बुलेटिन'}
            </span>
          )}
          <span className="text-[12px] font-semibold text-gray-200 truncate">
            {match?.series || 'लाइव क्रिकेट अपडेट'}
          </span>
        </div>

        {/* Carousel Arrows */}
        {matches.length > 1 && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="पिछला मैच"
              className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="अगला मैच"
              className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Match Scorecard Body */}
      <div className="px-4 py-3.5 flex-1 flex flex-col justify-center">
        {loading && !match ? (
          <div className="space-y-3">
            <div className="h-5 w-full bg-white/10 rounded animate-pulse" />
            <div className="h-5 w-3/4 bg-white/10 rounded animate-pulse" />
          </div>
        ) : (
          <div
            className={`grid gap-3 ${
              wide ? 'grid-cols-1 md:grid-cols-12 md:items-center' : 'grid-cols-1'
            }`}
          >
            <div className={`space-y-2.5 ${wide ? 'md:col-span-8' : ''}`}>
              {/* Team A */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex items-center justify-center w-10 h-6 rounded bg-brand-primary text-[11px] font-extrabold tracking-wide shrink-0">
                    {match.teamA.code}
                  </span>
                  <span className="text-sm font-bold text-gray-100 truncate">
                    {match.teamA.name}
                  </span>
                </div>
                <p className="text-base font-extrabold text-white num-tabular shrink-0">
                  {match.teamA.score}{' '}
                  {match.teamA.overs && (
                    <span className="text-xs font-medium text-gray-400">
                      ({match.teamA.overs})
                    </span>
                  )}
                </p>
              </div>

              {/* Team B */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="inline-flex items-center justify-center w-10 h-6 rounded bg-white/15 text-[11px] font-extrabold tracking-wide shrink-0">
                    {match.teamB.code}
                  </span>
                  <span className="text-sm font-bold text-gray-300 truncate">
                    {match.teamB.name}
                  </span>
                </div>
                <p className="text-sm font-bold text-gray-300 num-tabular shrink-0">
                  {match.teamB.score}{' '}
                  {match.teamB.overs && (
                    <span className="text-xs font-medium text-gray-400">
                      ({match.teamB.overs})
                    </span>
                  )}
                </p>
              </div>
            </div>

            {wide && (
              <div className="md:col-span-4 md:text-right md:border-l md:border-white/10 md:pl-4">
                <p className="text-xs text-gray-400">Current Run Rate</p>
                <p className="text-xl font-extrabold text-emerald-300 num-tabular">
                  {match.crr}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Status Footer & Dots */}
      <div className="px-4 py-2 bg-black/25 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11.5px] font-medium text-amber-300 truncate flex-1 min-w-0">
          {!wide && match?.crr ? `CRR: ${match.crr} • ` : ''}
          {match?.status}
          {!data?.isLiveFeed && (
            <span className="ml-2 text-[10px] text-gray-400 font-normal">• Vayuora Sports</span>
          )}
        </p>

        {matches.length > 1 && (
          <div className="flex items-center gap-1.5 shrink-0" role="tablist" aria-label="मैच बदलें">
            {matches.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={idx === safeIdx}
                aria-label={`मैच ${idx + 1}: ${m.teamA.code} बनाम ${m.teamB.code}`}
                onClick={() => setActiveIdx(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === safeIdx ? 'w-4 bg-emerald-400' : 'w-1.5 bg-white/30 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
