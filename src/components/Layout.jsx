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

export default function Layout() {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-brand-surface text-brand-charcoal">
      <Header onOpenSearch={() => setSearchOpen(true)} />
      <StickyNav />
      <Ticker />
      <WidgetErrorBoundary>
        <MarketTicker />
      </WidgetErrorBoundary>

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />
      <MobileBottomNav />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
