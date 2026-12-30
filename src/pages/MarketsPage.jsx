import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';
import { usePolling } from '../hooks/usePolling';
import { fetchMarketIndices } from '../services/liveData';
import { usePageMeta } from '../utils/seo';
import FiiDiiSection from '../components/widgets/FiiDiiSection';
import BullionWidget from '../components/widgets/BullionWidget';
import WidgetErrorBoundary from '../components/widgets/WidgetErrorBoundary';
import AdSlot from '../components/AdSlot';

export default function MarketsPage() {
  usePageMeta({
    title: 'भारतीय शेयर बाज़ार, सोना-चांदी व FII/DII डेटा',
    description:
      'NIFTY 50, SENSEX, BANK NIFTY, NIFTY MIDCAP लाइव अपडेट, सोना-चांदी (Bullion) दरें और FII/DII निवेश प्रवाह विश्लेषण।',
    canonicalPath: '/markets',
  });

  const { data, loading, refresh } = usePolling(fetchMarketIndices, 60000, []);
  const indices = data?.indices || [];
  const isOpen = data?.isOpen ?? false;

  return (
    <div className="max-w-[1320px] mx-auto px-3 sm:px-4 py-5 sm:py-7 space-y-6">
      {/* Breadcrumbs */}
      <nav aria-label="ब्रेडक्रम्ब" className="flex items-center gap-1.5 text-xs sm:text-[13px] text-gray-500">
        <Link to="/" className="hover:text-brand-primary font-medium">
          होम
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-bold text-brand-primary">बाज़ार व वित्त (Markets)</span>
      </nav>

      {/* Header Banner */}
      <section className="bg-brand-charcoal text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-4 border-brand-primary">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span
              className={`inline-flex items-center gap-1.5 text-[11.5px] font-bold px-2.5 py-0.5 rounded-full ${
                isOpen
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-white/10 text-gray-300 border border-white/20'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-gray-400'}`}
              />
              {isOpen ? 'Market Live (NSE / BSE)' : 'Market Closed (IST)'}
            </span>
            <span className="text-xs text-gray-400 num-tabular">
              सोम–शुक्र: 09:15 – 15:30 IST
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            भारतीय शेयर बाज़ार व कमोडिटी डैशबोर्ड
          </h1>
          <p className="text-sm text-gray-300 mt-1">
            प्रमुख सूचकांक, सर्राफा (Bullion) दरें और संस्थागत निवेशक (FII/DII) प्रवाह का एकीकृत विश्लेषण।
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-bold transition-colors self-start sm:self-center shrink-0"
        >
          <RefreshCw className="w-4 h-4" />
          अपडेट करें
        </button>
      </section>

      {/* Indices KPI Grid */}
      <section aria-label="प्रमुख शेयर सूचकांक" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading && !indices.length
          ? [1, 2, 3, 4].map((n) => (
              <div key={n} className="h-32 bg-white border border-gray-200 rounded-xl animate-pulse" />
            ))
          : indices.map((item) => {
              const up = item.change >= 0;
              return (
                <div
                  key={item.id}
                  className="bg-white border border-brand-border rounded-xl p-4 shadow-card hover:shadow-card-hover transition-shadow"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-extrabold text-gray-500 tracking-wide">
                      {item.symbol}
                    </p>
                    <span
                      className={`inline-flex items-center gap-0.5 text-[11px] font-extrabold px-2 py-0.5 rounded-full num-tabular ${
                        up
                          ? 'bg-brand-primary-light text-brand-primary'
                          : 'bg-red-50 text-brand-breaking'
                      }`}
                    >
                      {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                      {up ? '+' : ''}
                      {item.pct.toFixed(2)}%
                    </span>
                  </div>
                  <p className="text-2xl font-extrabold text-brand-charcoal mt-2 num-tabular">
                    {item.value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p
                    className={`text-sm font-bold num-tabular mt-0.5 ${
                      up ? 'text-brand-primary' : 'text-brand-breaking'
                    }`}
                  >
                    {up ? '+' : ''}
                    {item.change.toFixed(2)} अंक
                  </p>
                  <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500 num-tabular">
                    <span>H: {item.high.toLocaleString('en-IN')}</span>
                    <span>L: {item.low.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              );
            })}
      </section>

      {/* Main Content: FII/DII + Bullion Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <WidgetErrorBoundary>
            <FiiDiiSection showViewAll={false} />
          </WidgetErrorBoundary>
        </div>
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-16">
          <WidgetErrorBoundary>
            <BullionWidget />
          </WidgetErrorBoundary>
          <AdSlot variant="rectangle" />
        </aside>
      </div>
    </div>
  );
}
