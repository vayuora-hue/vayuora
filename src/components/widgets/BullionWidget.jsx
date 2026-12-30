import React, { useState } from 'react';
import { TrendingUp, TrendingDown, Coins, ChevronDown } from 'lucide-react';
import { BULLION_CITIES } from '../../data/liveWidgets';
import { fetchBullionRates } from '../../services/liveData';
import { usePolling } from '../../hooks/usePolling';

function RateRow({ label, unit, price, change }) {
  const up = change >= 0;
  return (
    <div className="flex items-center justify-between gap-2 py-2.5">
      <div>
        <p className="text-[13.5px] font-bold text-brand-charcoal leading-tight">{label}</p>
        <p className="text-[11px] text-gray-500">{unit}</p>
      </div>
      <div className="text-right">
        <p className="text-[15.5px] font-extrabold text-brand-charcoal num-tabular leading-tight">
          ₹{price.toLocaleString('en-IN')}
        </p>
        <span
          className={`inline-flex items-center gap-0.5 text-[11px] font-bold num-tabular mt-0.5 px-1.5 py-0.2 rounded ${
            up
              ? 'text-brand-primary bg-brand-primary-light'
              : 'text-brand-breaking bg-red-50'
          }`}
        >
          {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {up ? '+' : ''}₹{Math.abs(change).toLocaleString('en-IN')}
        </span>
      </div>
    </div>
  );
}

export default function BullionWidget() {
  const [cityId, setCityId] = useState('ranchi');
  // Poll every 10 minutes (pauses when tab hidden)
  const { data, loading } = usePolling(() => fetchBullionRates(cityId), 600000, [cityId]);

  const cityData = data?.city;

  return (
    <section
      aria-label="सोना-चांदी भाव (Bullion)"
      className="bg-white border border-brand-border rounded-xl shadow-card overflow-hidden min-h-[258px] h-full flex flex-col justify-between"
    >
      <div>
        {/* Header with City Selector */}
        <div className="px-4 py-3 border-b border-gray-100 bg-amber-50/60 flex items-center justify-between gap-2">
          <h2 className="text-[15.5px] font-extrabold text-brand-charcoal flex items-center gap-1.5 truncate">
            <Coins className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="truncate">सोना-चांदी भाव (Bullion)</span>
          </h2>
          <div className="relative shrink-0">
            <select
              value={cityId}
              onChange={(e) => setCityId(e.target.value)}
              aria-label="शहर चुनें"
              className="appearance-none bg-white border border-amber-300/80 text-gray-800 text-[12px] font-bold rounded-md pl-2.5 pr-6 py-1 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 cursor-pointer"
            >
              {BULLION_CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-gray-500 absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Body */}
        <div className="px-4 py-1 divide-y divide-gray-100">
          {loading && !cityData ? (
            <div className="py-4 space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex justify-between items-center">
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-24 bg-gray-200 rounded animate-pulse" />
                    <div className="h-2.5 w-16 bg-gray-100 rounded animate-pulse" />
                  </div>
                  <div className="h-5 w-20 bg-gray-200 rounded animate-pulse" />
                </div>
              ))}
            </div>
          ) : (
            <>
              <RateRow
                label="Gold 24K (सोना)"
                unit="प्रति 10 ग्राम"
                price={cityData.gold24k}
                change={cityData.gold24kChange}
              />
              <RateRow
                label="Gold 22K (आभूषण)"
                unit="प्रति 10 ग्राम"
                price={cityData.gold22k}
                change={cityData.gold22kChange}
              />
              <RateRow
                label="Silver (चांदी)"
                unit="प्रति 1 किलोग्राम"
                price={cityData.silver}
                change={cityData.silverChange}
              />
            </>
          )}
        </div>
      </div>

      {/* Footer Timestamp & Indicative Note */}
      <div className="px-4 py-2 bg-brand-surface/70 border-t border-gray-100 flex items-center justify-between gap-2 text-[11px] text-gray-500">
        <span className="num-tabular">
          Last updated: {data?.updatedAt || '18:00 IST'}
        </span>
        <span className="font-semibold text-gray-600">Indicative rates</span>
      </div>
    </section>
  );
}
