import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import CategoryPage from './pages/CategoryPage';
import ArticlePage from './pages/ArticlePage';
import ElectionsHubPage from './pages/ElectionsHubPage';
import MlaProfilePage from './pages/MlaProfilePage';
import LegalPage from './pages/LegalPage';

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
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />

          {/* Article Detail */}
          <Route path="/article/:slug" element={<ArticlePage />} />

          {/* UP 403 Vidhan Sabha Data Hub & Individual MLA Profile */}
          <Route path="/elections" element={<ElectionsHubPage />} />
          <Route path="/elections/:acCode" element={<MlaProfilePage />} />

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
