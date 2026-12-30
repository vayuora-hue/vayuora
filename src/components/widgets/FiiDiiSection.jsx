import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, TrendingDown, BarChart3 } from 'lucide-react';
import { usePolling } from '../../hooks/usePolling';
import { fetchFiiDiiData } from '../../services/liveData';

function FlowKpiCard({ title, subtitle, item }) {
  const positive = item.net >= 0;
  return (
    <div className="bg-brand-surface/70 border border-gray-200 rounded-xl p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wide">{title}</p>
          <p className="text-[13px] font-semibold text-gray-700 mt-0.5">{subtitle}</p>
        </div>
        <span
          className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full ${
            positive
              ? 'bg-brand-primary-light text-brand-primary'
              : 'bg-red-50 text-brand-breaking'
          }`}
        >
          {positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {positive ? 'Net Buy' : 'Net Sell'}
        </span>
      </div>

      <p
        className={`text-2xl sm:text-3xl font-extrabold mt-2 num-tabular ${
          positive ? 'text-brand-primary' : 'text-brand-breaking'
        }`}
      >
        {positive ? '+' : ''}₹{item.net.toLocaleString('en-IN', { maximumFractionDigits: 1 })} Cr
      </p>

      <div className="grid grid-cols-2 gap-2 mt-3 pt-2.5 border-t border-gray-200/80 text-xs num-tabular">
        <div>
          <span className="text-gray-500">खरीद: </span>
          <strong className="text-gray-800">₹{item.buy.toLocaleString('en-IN')} Cr</strong>
        </div>
        <div className="text-right">
          <span className="text-gray-500">बिक्री: </span>
          <strong className="text-gray-800">₹{item.sell.toLocaleString('en-IN')} Cr</strong>
        </div>
      </div>
    </div>
  );
}

export default function FiiDiiSection({ showViewAll = true }) {
  // Poll every 10 minutes
  const { data, loading } = usePolling(fetchFiiDiiData, 600000, []);

  if (loading && !data) {
    return (
      <section className="bg-white border border-brand-border rounded-xl p-5 min-h-[340px] animate-pulse">
        <div className="h-6 w-64 bg-gray-200 rounded mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-28 bg-gray-100 rounded-xl" />
          <div className="h-28 bg-gray-100 rounded-xl" />
        </div>
      </section>
    );
  }

  const maxAbs = Math.max(
    ...data.fiveDayHistory.flatMap((d) => [Math.abs(d.fii), Math.abs(d.dii)]),
    1
  );

  return (
    <section
      aria-label="FII / DII डेटा व बाज़ार विश्लेषण"
      className="bg-white border border-brand-border rounded-2xl shadow-card p-4 sm:p-6 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-100">
        <div>
          <h2 className="text-[19px] sm:text-[22px] font-extrabold text-brand-primary flex items-center gap-2">
            <BarChart3 className="w-5 h-5 shrink-0" />
            FII / DII डेटा व बाज़ार विश्लेषण
          </h2>
          <p className="text-xs sm:text-[13px] text-gray-500 mt-0.5 num-tabular">
            ताज़ा सत्र: {data.dateLabel} • अस्थायी (Provisional) डेटा
          </p>
        </div>
        {showViewAll && (
          <Link
            to="/markets"
            className="inline-flex items-center gap-1 text-[13px] font-bold text-brand-primary hover:underline shrink-0"
          >
            पूरा बाज़ार डैशबोर्ड <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        )}
      </div>

      {/* Top Row: 2-Column FII & DII KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FlowKpiCard
          title={data.latest.fii.label}
          subtitle={data.latest.fii.hindi}
          item={data.latest.fii}
        />
        <FlowKpiCard
          title={data.latest.dii.label}
          subtitle={data.latest.dii.hindi}
          item={data.latest.dii}
        />
      </div>

      {/* 5-Day Horizontal Bar Chart (Lightweight CSS) */}
      <div className="border border-gray-200 rounded-xl p-4 bg-brand-surface/40">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-extrabold text-brand-charcoal">
            पिछले 5 सत्रों का प्रवाह (₹ करोड़ में)
          </h3>
          <div className="flex items-center gap-3 text-[11.5px] font-bold">
            <span className="inline-flex items-center gap-1 text-gray-700">
              <span className="w-2.5 h-2.5 rounded-sm bg-brand-primary" /> FII / DII खरीद (+)
            </span>
            <span className="inline-flex items-center gap-1 text-gray-700">
              <span className="w-2.5 h-2.5 rounded-sm bg-brand-breaking" /> बिक्री (−)
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {data.fiveDayHistory.map((row) => (
            <div key={row.day} className="grid grid-cols-12 items-center gap-2 text-xs">
              <span className="col-span-3 sm:col-span-2 font-bold text-gray-700 num-tabular">
                {row.day}
              </span>
              <div className="col-span-9 sm:col-span-10 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* FII Bar */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-gray-500 w-7 shrink-0">FII</span>
                  <div className="flex-1 h-2.5 bg-gray-200/80 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        row.fii >= 0 ? 'bg-brand-primary' : 'bg-brand-breaking'
                      }`}
                      style={{ width: `${Math.max(6, (Math.abs(row.fii) / maxAbs) * 100)}%` }}
                    />
                  </div>
                  <span
                    className={`w-16 text-right font-bold num-tabular shrink-0 ${
                      row.fii >= 0 ? 'text-brand-primary' : 'text-brand-breaking'
                    }`}
                  >
                    {row.fii >= 0 ? '+' : ''}
                    {row.fii}
                  </span>
                </div>

                {/* DII Bar */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-gray-500 w-7 shrink-0">DII</span>
                  <div className="flex-1 h-2.5 bg-gray-200/80 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        row.dii >= 0 ? 'bg-emerald-600' : 'bg-brand-breaking'
                      }`}
                      style={{ width: `${Math.max(6, (Math.abs(row.dii) / maxAbs) * 100)}%` }}
                    />
                  </div>
                  <span
                    className={`w-16 text-right font-bold num-tabular shrink-0 ${
                      row.dii >= 0 ? 'text-emerald-700' : 'text-brand-breaking'
                    }`}
                  >
                    {row.dii >= 0 ? '+' : ''}
                    {row.dii}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Row: 3 Editorial Story Cards tagged "मार्केट विश्लेषण" */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {data.stories.map((story) => (
          <article
            key={story.id}
            className="group border border-gray-200 rounded-xl overflow-hidden bg-white hover:shadow-card-hover transition-all flex flex-col"
          >
            <Link
              to={`/article/${story.slug}`}
              className="block aspect-[16/10] bg-gray-100 overflow-hidden"
            >
              <img
                src={story.image}
                alt={story.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </Link>
            <div className="p-3.5 flex-1 flex flex-col justify-between">
              <div>
                <span className="inline-block text-[11px] font-extrabold text-brand-primary bg-brand-primary-light px-2 py-0.5 rounded mb-1.5">
                  मार्केट विश्लेषण
                </span>
                <h3 className="text-[15px] font-bold text-brand-charcoal leading-snug group-hover:text-brand-primary transition-colors line-clamp-2">
                  <Link to={`/article/${story.slug}`}>{story.title}</Link>
                </h3>
              </div>
              <p className="text-[11.5px] text-gray-500 mt-2 num-tabular">{story.timestamp}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
