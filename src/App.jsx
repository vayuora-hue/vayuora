import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage';
import ArticlePage from './pages/ArticlePage';
import ElectionsHubPage from './pages/ElectionsHubPage';
import MlaProfilePage from './pages/MlaProfilePage';
import MarketsPage from './pages/MarketsPage';
import StatesPage from './pages/StatesPage';
import RashifalPage from './pages/RashifalPage';
import PanchangPage from './pages/PanchangPage';
import RailwayPage from './pages/RailwayPage';
import RailwaysPage from './pages/RailwaysPage';
import FlightsPage from './pages/FlightsPage';
import Top100DigestPage from './pages/Top100DigestPage';
import LegalPage from './pages/LegalPage';
import ProtectedRoute from './components/admin/ProtectedRoute';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminMlaImportPage from './pages/AdminMlaImportPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* WordPress-free Admin Routes (standalone layout, no public ads) */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin/mla-import"
          element={
            <ProtectedRoute>
              {(user) => <AdminMlaImportPage user={user} />}
            </ProtectedRoute>
          }
        />

        <Route element={<Layout />}>
          <Route index element={<HomePage />} />

          {/* Article Detail (+ SEO URLs for flagship state cover stories) */}
          <Route path="/article/:slug" element={<ArticlePage />} />
          <Route
            path="/states/jharkhand/ranchi-law-order-and-census-2027-phase-2"
            element={<ArticlePage forcedSlug="ranchi-law-order-and-census-2027-phase-2" />}
          />
          <Route
            path="/states/bihar/55-ias-promotion-new-universities-recruitment-policy-2027"
            element={<ArticlePage forcedSlug="55-ias-promotion-new-universities-recruitment-policy-2027" />}
          />
          <Route
            path="/states/uttar-pradesh/up-election-2027-border-security-youth-agenda-cold-wave"
            element={<ArticlePage forcedSlug="up-election-2027-border-security-youth-agenda-cold-wave" />}
          />
          <Route
            path="/states/uttarakhand/uttarakhand-2027-development-winter-tourism-migration-safety"
            element={<ArticlePage forcedSlug="uttarakhand-2027-development-winter-tourism-migration-safety" />}
          />
          <Route
            path="/states/himachal-pradesh/himachal-2027-winter-tourism-horticulture-green-energy"
            element={<ArticlePage forcedSlug="himachal-2027-winter-tourism-horticulture-green-energy" />}
          />
          <Route
            path="/states/punjab/punjab-2027-census-phase-2-agriculture-industry-roadmap"
            element={<ArticlePage forcedSlug="punjab-2027-census-phase-2-agriculture-industry-roadmap" />}
          />
          <Route
            path="/states/telangana/telangana-2027-hyderabad-tech-ai-urban-infra-agriculture"
            element={<ArticlePage forcedSlug="telangana-2027-hyderabad-tech-ai-urban-infra-agriculture" />}
          />
          <Route
            path="/states/karnataka/karnataka-2027-drought-relief-bengaluru-ai-security-power-deal"
            element={<ArticlePage forcedSlug="karnataka-2027-drought-relief-bengaluru-ai-security-power-deal" />}
          />
          <Route
            path="/cities/dehradun/rashtrapati-udyan-opens-new-year-traffic-plan-2027"
            element={<ArticlePage forcedSlug="rashtrapati-udyan-opens-new-year-traffic-plan-2027" />}
          />
          <Route
            path="/cities/rishikesh/ram-jhula-reopening-new-year-traffic-plan-zero-zone-2027"
            element={<ArticlePage forcedSlug="ram-jhula-reopening-new-year-traffic-plan-zero-zone-2027" />}
          />
          <Route
            path="/cities/hubballi/hubballi-2027-bagban-jamaat-ban-policing-drought-relief"
            element={<ArticlePage forcedSlug="hubballi-2027-bagban-jamaat-ban-policing-drought-relief" />}
          />
          <Route
            path="/cities/hyderabad/old-city-metro-construction-2027-real-estate-boost"
            element={<ArticlePage forcedSlug="old-city-metro-construction-2027-real-estate-boost" />}
          />
          <Route
            path="/cities/kiriburu/kiriburu-jharkhand-2027-mahaulgulan-delimitation-census-phase-2"
            element={<ArticlePage forcedSlug="kiriburu-jharkhand-2027-mahaulgulan-delimitation-census-phase-2" />}
          />
          <Route
            path="/cities/siwan/siwan-bihar-2027-ias-promotion-universities-recruitment-rules"
            element={<ArticlePage forcedSlug="siwan-bihar-2027-ias-promotion-universities-recruitment-rules" />}
          />
          <Route
            path="/international/nepal/nepal-2027-india-border-security-tourism-energy-relations"
            element={<ArticlePage forcedSlug="nepal-2027-india-border-security-tourism-energy-relations" />}
          />
          <Route
            path="/international/nepal/hetauda-padampokhari-2027-development-connectivity-report"
            element={<ArticlePage forcedSlug="hetauda-padampokhari-2027-development-connectivity-report" />}
          />
          <Route
            path="/international/nepal/kathmandu-2027-pashupatinath-heritage-tourism-traffic-report"
            element={<ArticlePage forcedSlug="kathmandu-2027-pashupatinath-heritage-tourism-traffic-report" />}
          />
          <Route
            path="/international/japan/japan-2027-ai-robotics-demographics-india-partnership"
            element={<ArticlePage forcedSlug="japan-2027-ai-robotics-demographics-india-partnership" />}
          />
          <Route
            path="/business-tech/new-jersey-deloitte-moodys-infosys-2027-report"
            element={<ArticlePage forcedSlug="new-jersey-deloitte-moodys-infosys-2027-report" />}
          />

          {/* 100 Top News Stories Digest (1 Jan 2027) */}
          <Route
            path="/roundup/2027/100-top-news-stories-ranchi-jharkhand-india-world-jan-1-2027"
            element={<Top100DigestPage />}
          />
          <Route
            path="/article/100-top-news-stories-ranchi-jharkhand-india-world-jan-1-2027"
            element={<Top100DigestPage />}
          />
          <Route path="/top-100" element={<Top100DigestPage />} />

          {/* UP 403 Vidhan Sabha Data Hub & Individual MLA Profile */}
          <Route path="/elections" element={<ElectionsHubPage />} />
          <Route path="/elections/:acCode" element={<MlaProfilePage />} />

          {/* Dedicated Markets & Commodities Hub */}
          <Route path="/markets" element={<MarketsPage />} />

          {/* Dedicated States & UTs Daily Briefs Hub (1 Jan 2027) */}
          <Route path="/states" element={<StatesPage />} />

          {/* Dedicated Astrology / 2027 Yearly Horoscope & Panchang */}
          <Route path="/rashifal" element={<RashifalPage />} />
          <Route path="/rashifal/2027" element={<RashifalPage />} />
          <Route path="/panchang" element={<PanchangPage />} />

          {/* Dedicated Indian Railways Live Seat Search (30s auto-refresh) */}
          <Route path="/railway" element={<RailwayPage />} />
          <Route path="/railways" element={<RailwaysPage />} />

          {/* Dedicated Flights Search & Live Status (Domestic + International) */}
          <Route path="/flights" element={<FlightsPage />} />

          {/* Mandatory Google News & AdSense Legal Pages */}
          <Route path="/about" element={<LegalPage type="about" />} />
          <Route path="/editorial-policy" element={<LegalPage type="editorial" />} />
          <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />

          {/* Category Listing Routes */}
          <Route path="/:category" element={<CategoryPage />} />

          {/* Catch-all fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
