import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import StickyNav from './StickyNav';
import Ticker from './Ticker';
import MarketTicker from './widgets/MarketTicker';
import WidgetErrorBoundary from './widgets/WidgetErrorBoundary';
import Footer from './Footer';
import MobileBottomNav from './MobileBottomNav';
import SearchModal from './SearchModal';
import BackToTop from './BackToTop';

export default function Layout() {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-brand-surface text-brand-charcoal">
      {/* Accessible Skip-to-Content Link (International A11y Standard) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-brand-primary focus:text-white focus:font-bold focus:shadow-lg"
      >
        मुख्य सामग्री पर जाएं
      </a>
      <Header onOpenSearch={() => setSearchOpen(true)} />
      <StickyNav />
      <Ticker />
      <WidgetErrorBoundary>
        <MarketTicker />
      </WidgetErrorBoundary>

      <main id="main-content" className="flex-1 focus:outline-none">
        <Outlet />
      </main>

      <Footer />
      <BackToTop />
      <MobileBottomNav />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
