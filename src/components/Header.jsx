import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Newspaper,
  PlaySquare,
  Globe,
  Share2,
  Youtube,
  Search,
} from 'lucide-react';
import AdSlot from './AdSlot';
import WeatherWidget from './widgets/WeatherWidget';
import WidgetErrorBoundary from './widgets/WidgetErrorBoundary';
import LanguageTranslator from './LanguageTranslator';
import { getFormattedISTDate } from '../utils/seo';

export default function Header({ onOpenSearch }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const formattedDate = getFormattedISTDate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      if (onOpenSearch) onOpenSearch();
      return;
    }
    // Smart search routing: AC numbers jump straight to UP 403 Data Hub
    if (/^(ac\s*)?\d{1,3}$/i.test(trimmed)) {
      const num = trimmed.replace(/\D/g, '');
      navigate(`/elections/${num}`);
    } else if (/विधायक|चुनाव|लखनऊ|इटावा|औरैया|रसूलाबाद|गोरखपुर|करहल/i.test(trimmed)) {
      navigate(`/elections?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(`/local?q=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-emerald-900/10 shadow-[0_2px_10px_rgba(17,24,39,0.04)]">
      {/* Thin Glossy Brand Spectrum Accent Bar */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-[#0D5C34] via-[#10B981] to-[#EA580C]"
      />
      {/* Top Utility Bar */}
      <div className="bg-gradient-to-r from-[#F4F8F6] via-[#FFFFFF] to-[#FFF7F2] border-b border-gray-200/80">
        <div className="max-w-[1320px] mx-auto px-3 sm:px-4 h-9 flex items-center justify-between text-[12px] sm:text-[12.5px] text-gray-600 gap-2">
          {/* Date & Ranchi Weather */}
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 font-medium text-gray-700 whitespace-nowrap">
              <Calendar className="w-3.5 h-3.5 text-brand-primary shrink-0" />
              <span className="num-tabular truncate">{formattedDate}</span>
            </span>
            <span className="hidden sm:inline-block w-px h-3.5 bg-gray-300" aria-hidden="true" />
            <WidgetErrorBoundary
              fallback={
                <span className="text-xs font-medium text-gray-600 whitespace-nowrap">
                  मौसम लोड हो रहा है…
                </span>
              }
            >
              <WeatherWidget />
            </WidgetErrorBoundary>
          </div>

          {/* Right Utility Links, Language Translator & Social Icons */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/national"
              className="hidden md:inline-flex items-center gap-1 font-semibold text-gray-700 hover:text-brand-primary transition-colors whitespace-nowrap"
            >
              <span>राज्य चुनें</span>
            </Link>
            <LanguageTranslator />
            <span className="hidden sm:inline-block w-px h-3.5 bg-gray-300" aria-hidden="true" />
            <Link
              to="/national?state=झारखंड"
              className="hidden lg:inline-flex items-center gap-1 font-semibold text-gray-700 hover:text-brand-primary transition-colors"
            >
              <Newspaper className="w-3.5 h-3.5" />
              <span>ई-पेपर</span>
            </Link>
            <a
              href="/#web-stories"
              className="hidden lg:inline-flex items-center gap-1 font-semibold text-gray-700 hover:text-brand-primary transition-colors"
            >
              <PlaySquare className="w-3.5 h-3.5" />
              <span>वीडियो</span>
            </a>
            <div className="hidden sm:flex items-center gap-2 text-gray-500">
              <a
                href="https://www.vayuora.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Vayuora Website"
                className="hover:text-brand-primary transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                aria-label="Share Vayuora Media"
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({
                      title: 'Vayuora Media',
                      url: window.location.href,
                    }).catch(() => {});
                  }
                }}
                className="hover:text-brand-primary transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
              <a
                href="/#web-stories"
                aria-label="Vayuora Videos"
                className="hover:text-brand-breaking transition-colors"
              >
                <Youtube className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header: Brand Logo (Left) + Search & 728x90 Ad Slot (Right) */}
      <div className="max-w-[1320px] mx-auto px-3 sm:px-4 py-3 sm:py-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 lg:gap-6">
          {/* Brand Logo */}
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 sm:gap-3 group shrink-0 notranslate"
              translate="no"
              aria-label="Vayuora Media होमपेज"
            >
              <img
                src="/logo-light.svg"
                alt="Vayuora Media — विश्वसनीय, तेज़ और तथ्यपरक हिंदी पत्रकारिता"
                className="h-11 sm:h-12 md:h-[54px] w-auto object-contain"
              />
            </Link>

            {/* Mobile Quick Search Toggle */}
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="खोजें"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full bg-brand-surface border border-gray-200 text-gray-700 hover:border-brand-primary hover:text-brand-primary transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>

          {/* Right Column: Search Bar + Responsive 728x90 AdSense Slot */}
          <div className="flex-1 flex flex-col items-stretch lg:items-end gap-2 max-w-full lg:max-w-[728px]">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className="relative w-full lg:max-w-[340px]"
            >
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="खबरें, जिले या विधायक खोजें..."
                aria-label="खबरें, जिले या विधायक खोजें"
                className="w-full h-9 pl-9 pr-3 text-sm bg-brand-surface border border-gray-200 rounded-md placeholder:text-gray-400 text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary transition-all"
              />
            </form>

            {/* 728x90 Ad Slot (Desktop full leaderboard, mobile compact strip to avoid CLS) */}
            <div className="hidden sm:block w-full">
              <AdSlot variant="headerCompact" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
