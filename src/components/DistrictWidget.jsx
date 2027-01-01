import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, MapPin, ShieldCheck, Clock, ArrowRight } from 'lucide-react';
import { JHARKHAND_DISTRICTS } from '../data/categories';
import { CONSTITUENCIES, HOMEPAGE_AC_HIGHLIGHTS, PARTY_META } from '../data/constituencies';
import { ARTICLES } from '../data/articles';
import { fetchWeatherForCity } from '../services/liveData';
import { usePolling } from '../hooks/usePolling';

export default function DistrictWidget() {
  const [selectedDistrict, setSelectedDistrict] = useState('ranchi');
  const navigate = useNavigate();

  const districtObj = JHARKHAND_DISTRICTS.find((d) => d.id === selectedDistrict);
  const { data: liveDistrictWeather } = usePolling(
    () => fetchWeatherForCity(selectedDistrict),
    180000,
    [selectedDistrict]
  );
  const districtArticles = ARTICLES.filter((a) => a.district === selectedDistrict).slice(0, 2);

  const highlightCards = HOMEPAGE_AC_HIGHLIGHTS.map((code) =>
    CONSTITUENCIES.find((c) => c.acCode === code)
  ).filter(Boolean);

  const handleQuickJump = (e) => {
    const val = e.target.value;
    if (val) navigate(`/elections/${val}`);
  };

  return (
    <section
      aria-label="अपना जिला व विधानसभा चुनें"
      className="bg-white border border-brand-border rounded-xl shadow-card p-4 sm:p-5"
    >
      {/* Top Control Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <h2 className="text-[17px] sm:text-[18px] font-extrabold text-brand-charcoal mr-1">
            अपना जिला व विधानसभा चुनें
          </h2>
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="झारखंड के प्रमुख जिले">
            {JHARKHAND_DISTRICTS.map((dist) => {
              const active = dist.id === selectedDistrict;
              return (
                <button
                  key={dist.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedDistrict(dist.id)}
                  className={`px-3 py-1 rounded-full text-[13px] font-semibold border transition-all ${
                    active
                      ? 'bg-brand-primary text-white border-brand-primary shadow-sm'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-brand-primary/50 hover:text-brand-primary'
                  }`}
                >
                  {dist.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: UP AC 403 Quick Jump Dropdown */}
        <div className="flex items-center gap-2 shrink-0">
          <label
            htmlFor="up-ac-quick-jump"
            className="text-[12.5px] font-bold text-gray-600 whitespace-nowrap"
          >
            UP AC 403 क्विक जंप
          </label>
          <div className="relative">
            <select
              id="up-ac-quick-jump"
              defaultValue=""
              onChange={handleQuickJump}
              className="appearance-none bg-brand-surface border border-gray-300 text-gray-800 text-[13px] font-semibold rounded-md pl-3 pr-8 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary cursor-pointer"
            >
              <option value="" disabled>
                AC 175 • लखनऊ कैंट
              </option>
              {CONSTITUENCIES.map((c) => (
                <option key={c.acCode} value={c.acCode}>
                  AC {c.acCode} • {c.constituencyName}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-gray-500 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* 3-Column UP AC Cards (matching Stitch UI) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 mt-4">
        {highlightCards.map((ac) => {
          const partyInfo = PARTY_META[ac.party] || { bg: '#F3F4F6', color: '#374151', border: '#D1D5DB' };
          return (
            <Link
              key={ac.acCode}
              to={`/elections/${ac.acCode}`}
              className="group block bg-brand-surface/70 hover:bg-white border border-gray-200 hover:border-brand-primary/50 rounded-lg p-3.5 transition-all hover:shadow-card-hover"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-[12.5px] font-semibold text-gray-500 num-tabular">
                  AC {ac.acCode} <span className="mx-1 text-gray-300">•</span> {ac.constituencyName}
                </p>
                <span
                  className="text-[11px] font-extrabold px-2 py-0.5 rounded border shrink-0"
                  style={{
                    backgroundColor: partyInfo.bg,
                    color: partyInfo.color,
                    borderColor: partyInfo.border,
                  }}
                >
                  {ac.party}
                </span>
              </div>
              <p className="text-[17px] font-extrabold text-brand-charcoal mt-1 group-hover:text-brand-primary transition-colors">
                {ac.mlaName}
              </p>
              <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-gray-200/80">
                <span className="text-[12.5px] font-semibold text-gray-700 num-tabular">
                  अंतर: <strong className="text-brand-charcoal">{ac.margin}</strong>
                </span>
                <span className="inline-flex items-center gap-1 text-[11.5px] font-bold text-brand-primary bg-brand-primary-light px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3 h-3" />
                  {ac.verificationStatus}
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Selected Jharkhand District Mini-Feed */}
      {districtObj && (
        <div className="mt-4 pt-3.5 border-t border-dashed border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-brand-primary bg-brand-primary-light px-2.5 py-1 rounded-md shrink-0 num-tabular">
              <MapPin className="w-3.5 h-3.5" />
              {districtObj.name} ({liveDistrictWeather ? `${liveDistrictWeather.temp}°C` : '—'})
            </span>
            <div className="flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1.5 min-w-0">
              {districtArticles.map((art) => (
                <Link
                  key={art.id}
                  to={`/article/${art.slug}`}
                  className="text-[13px] font-semibold text-gray-700 hover:text-brand-primary truncate max-w-[340px] flex items-center gap-1.5"
                >
                  <Clock className="w-3 h-3 text-gray-400 shrink-0" />
                  <span className="truncate">{art.title}</span>
                </Link>
              ))}
            </div>
          </div>
          <Link
            to="/elections"
            className="inline-flex items-center gap-1 text-[13px] font-bold text-brand-primary hover:underline whitespace-nowrap shrink-0"
          >
            सभी 403 सीटें देखें <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </section>
  );
}
