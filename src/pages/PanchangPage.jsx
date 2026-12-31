import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Sun,
  Moon,
  Clock,
  Sparkles,
  AlertTriangle,
  Calendar,
  MapPin,
  CheckCircle2,
  Ban,
} from 'lucide-react';
import panchangData from '../data/panchang2027.json';
import { usePageMeta } from '../utils/seo';
import AdSlot from '../components/AdSlot';

export default function PanchangPage() {
  const [cityId, setCityId] = useState('ranchi');
  const city = panchangData.cities.find((c) => c.id === cityId) || panchangData.cities[0];

  usePageMeta({
    title: `आज का पंचांग व शुभ मुहूर्त — ${panchangData.date_hi}`,
    description:
      'आज का हिंदी पंचांग, सूर्योदय-सूर्यास्त, अभिजीत मुहूर्त, राहुकाल, चौघड़िया और जनवरी 2027 विवाह, गृह प्रवेश व वाहन खरीद शुभ मुहूर्त।',
    canonicalPath: '/panchang',
  });

  return (
    <div className="max-w-[1320px] mx-auto px-3 sm:px-4 py-5 sm:py-7 space-y-6">
      {/* Breadcrumbs */}
      <nav aria-label="ब्रेडक्रम्ब" className="flex items-center gap-1.5 text-xs sm:text-[13px] text-gray-500">
        <Link to="/" className="hover:text-brand-primary font-medium">
          होम
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/rashifal/2027" className="hover:text-brand-primary font-medium">
          राशिफल 2027
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-bold text-brand-primary">पंचांग व शुभ मुहूर्त</span>
      </nav>

      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-brand-charcoal via-[#1e2923] to-brand-breaking text-white rounded-2xl p-5 sm:p-8 shadow-card">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-white/15 border border-white/25 px-3 py-1 rounded-full text-amber-200">
              <Sparkles className="w-3.5 h-3.5" /> {panchangData.samvat}
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
              आज का पंचांग व शुभ मुहूर्त
            </h1>
            <p className="text-sm sm:text-base text-orange-100">
              {panchangData.date_hi} • {panchangData.paksha_hi} • लेखक: <strong>{panchangData.author}</strong>
            </p>
          </div>

          {/* City Selector */}
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-4 min-w-[230px] shrink-0 space-y-2">
            <label htmlFor="panchang-city" className="text-xs font-bold text-amber-200 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> शहर चुनें (IST)
            </label>
            <select
              id="panchang-city"
              value={cityId}
              onChange={(e) => setCityId(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-white text-brand-charcoal font-bold text-sm focus:outline-none focus:ring-2 focus:ring-amber-300 cursor-pointer"
            >
              {panchangData.cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2 text-xs pt-1 num-tabular">
              <div className="bg-black/20 rounded-lg px-2.5 py-1.5">
                <p className="text-[10.5px] text-amber-200 flex items-center gap-1">
                  <Sun className="w-3 h-3" /> सूर्योदय
                </p>
                <p className="font-extrabold">{city.sunrise}</p>
              </div>
              <div className="bg-black/20 rounded-lg px-2.5 py-1.5">
                <p className="text-[10.5px] text-orange-200 flex items-center gap-1">
                  <Moon className="w-3 h-3" /> सूर्यास्त
                </p>
                <p className="font-extrabold">{city.sunset}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid: Panchang Elements + Shubh / Ashubh Timings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Panchang Table */}
        <section className="lg:col-span-5 bg-white border border-brand-border rounded-2xl shadow-card overflow-hidden">
          <div className="px-5 py-3.5 bg-brand-primary text-white flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <h2 className="text-base sm:text-lg font-extrabold">दैनिक पंचांग ({city.name})</h2>
          </div>
          <dl className="divide-y divide-gray-100 text-sm">
            {panchangData.panchang_elements.map((row) => (
              <div key={row.label} className="flex items-start justify-between gap-3 px-4 py-3">
                <dt className="font-semibold text-gray-500 shrink-0">{row.label}</dt>
                <dd className="font-bold text-brand-charcoal text-right">{row.value}</dd>
              </div>
            ))}
            <div className="flex items-start justify-between gap-3 px-4 py-3 bg-brand-surface/50">
              <dt className="font-semibold text-gray-500">चंद्रोदय / चंद्रास्त</dt>
              <dd className="font-bold text-brand-charcoal text-right num-tabular">
                {city.moonrise} / {city.moonset}
              </dd>
            </div>
          </dl>
        </section>

        {/* Shubh & Ashubh Muhurat */}
        <div className="lg:col-span-7 space-y-5">
          <section className="bg-white border border-brand-border rounded-2xl shadow-card p-5 space-y-3">
            <h2 className="text-lg font-extrabold text-brand-primary flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" /> आज के शुभ मुहूर्त
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {panchangData.timings.shubh.map((item) => (
                <div
                  key={item.name}
                  className="bg-brand-primary-light/65 border border-brand-primary/20 rounded-xl p-3.5"
                >
                  <p className="text-sm font-extrabold text-brand-primary">{item.name}</p>
                  <p className="text-base font-extrabold text-brand-charcoal num-tabular mt-0.5">
                    {item.time}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">{item.note}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-brand-border rounded-2xl shadow-card p-5 space-y-3">
            <h2 className="text-lg font-extrabold text-brand-breaking flex items-center gap-2">
              <Ban className="w-5 h-5" /> आज के अशुभ समय / राहुकाल
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {panchangData.timings.ashubh.map((item) => (
                <div
                  key={item.name}
                  className="bg-orange-50 border border-orange-200 border-l-4 border-l-brand-breaking rounded-xl p-3.5"
                >
                  <p className="text-xs font-extrabold text-brand-breaking">{item.name}</p>
                  <p className="text-sm font-extrabold text-brand-charcoal num-tabular mt-0.5">
                    {item.time}
                  </p>
                  <p className="text-[11.5px] text-gray-600 mt-1">{item.note}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Day Choghadiya */}
      <section className="bg-white border border-brand-border rounded-2xl shadow-card p-5 space-y-3.5">
        <h2 className="text-lg sm:text-xl font-extrabold text-brand-charcoal flex items-center gap-2">
          <Clock className="w-5 h-5 text-brand-breaking" /> दिन का चौघड़िया (रांची IST आधार)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {panchangData.choghadiya_day.map((c) => {
            const isGood = c.type === 'शुभ' || c.type === 'उत्तम';
            return (
              <div
                key={c.slot}
                className={`rounded-xl border p-3 text-center ${
                  c.type === 'उत्तम'
                    ? 'bg-emerald-50 border-emerald-300'
                    : isGood
                    ? 'bg-brand-primary-light/50 border-brand-primary/20'
                    : 'bg-orange-50/70 border-orange-200'
                }`}
              >
                <p className="text-sm font-extrabold text-brand-charcoal">{c.name}</p>
                <p className="text-[11.5px] font-semibold text-gray-600 num-tabular mt-0.5">
                  {c.slot}
                </p>
                <span
                  className={`inline-block mt-1.5 text-[10.5px] font-extrabold px-2 py-0.5 rounded-full ${
                    isGood ? 'bg-brand-primary text-white' : 'bg-brand-breaking text-white'
                  }`}
                >
                  {c.type}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* January 2027 Shubh Muhurat Calendar */}
      <section className="bg-white border border-brand-border rounded-2xl shadow-card overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-2 bg-brand-surface/50">
          <h2 className="text-lg sm:text-xl font-extrabold text-brand-primary">
            जनवरी 2027 — प्रमुख शुभ मुहूर्त कैलेंडर
          </h2>
          <Link to="/rashifal/2027" className="text-xs font-bold text-brand-breaking hover:underline">
            वार्षिक राशिफल 2027 देखें →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
          {panchangData.january_muhurats.map((m) => (
            <div key={m.category} className="bg-brand-surface/70 border border-gray-200 rounded-xl p-4">
              <h3 className="text-sm font-extrabold text-brand-charcoal">{m.category}</h3>
              <p className="text-[15px] font-extrabold text-brand-primary mt-1 num-tabular">
                {m.dates}
              </p>
              <p className="text-xs text-gray-600 mt-1">{m.note}</p>
            </div>
          ))}
        </div>
      </section>

      <AdSlot variant="banner" />

      {/* Editorial Disclaimer */}
      <section className="bg-amber-50 border border-amber-300 border-l-4 border-l-amber-500 rounded-xl p-4 flex items-start gap-2.5 text-sm text-amber-950">
        <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed text-amber-900">{panchangData.disclaimer_hi}</p>
      </section>
    </div>
  );
}
