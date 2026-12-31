import React from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { ChevronRight, TrendingUp } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { ARTICLES } from '../data/articles';
import dailyBriefs from '../data/dailyBriefs.json';
import { usePageMeta } from '../utils/seo';
import NewsCard from '../components/NewsCard';
import AdSlot from '../components/AdSlot';
import DailyBriefsGrid from '../components/DailyBriefsGrid';
import CricketScoreWidget from '../components/widgets/CricketScoreWidget';
import WidgetErrorBoundary from '../components/widgets/WidgetErrorBoundary';

export default function CategoryPage() {
  const { category } = useParams();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || '';

  const meta = CATEGORY_MAP[category] || {
    label: category || 'समाचार',
    shortLabel: category || 'समाचार',
    description: 'Vayuora Media के ताज़ा और विश्वसनीय हिंदी समाचार।',
  };

  usePageMeta({
    title: searchQuery ? `"${searchQuery}" खोज परिणाम` : meta.label,
    description: meta.description,
    canonicalPath: `/${category}`,
  });

  // Match category articles first, fallback to relevant mix so every route looks full
  let filtered = ARTICLES.filter((a) => a.category === category);
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = ARTICLES.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.categoryLabel.toLowerCase().includes(q)
    );
  }
  const supplemental =
    !searchQuery && filtered.length < 4
      ? ARTICLES.filter((a) => a.category !== category).slice(0, 4 - filtered.length)
      : [];
  const displayArticles = [...filtered, ...supplemental];

  const trending = ARTICLES.filter((a) => a.isTrending);

  return (
    <div className="max-w-[1320px] mx-auto px-3 sm:px-4 py-5 sm:py-7">
      {/* Breadcrumbs */}
      <nav aria-label="ब्रेडक्रम्ब" className="flex items-center gap-1.5 text-xs sm:text-[13px] text-gray-500 mb-3">
        <Link to="/" className="hover:text-brand-primary font-medium">
          होम
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-bold text-brand-primary">
          {searchQuery ? `खोज: "${searchQuery}"` : meta.label}
        </span>
      </nav>

      {/* Page Heading Banner */}
      <div className="bg-white border border-brand-border rounded-xl p-4 sm:p-5 mb-6 shadow-card border-l-4 border-l-brand-primary">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal">
          {searchQuery ? `"${searchQuery}" के लिए खोज परिणाम` : meta.label}
        </h1>
        <p className="text-sm sm:text-[15px] text-gray-600 mt-1">{meta.description}</p>
      </div>

      {/* Live Cricket Scoreboard Banner on /sports */}
      {category === 'sports' && !searchQuery && (
        <div className="mb-6">
          <WidgetErrorBoundary>
            <CricketScoreWidget wide />
          </WidgetErrorBoundary>
        </div>
      )}

      {/* 2-Column Main Grid + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          {displayArticles.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              {displayArticles.map((art) => (
                <NewsCard key={art.id} article={art} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-brand-border rounded-xl p-8 text-center">
              <p className="text-base font-bold text-gray-800">इस खोज से जुड़ा कोई समाचार नहीं मिला।</p>
              <Link
                to="/"
                className="inline-block mt-3 text-sm font-bold text-brand-primary hover:underline"
              >
                होमपेज पर वापस जाएं
              </Link>
            </div>
          )}
          {/* Daily Briefs Integrations for /national and /international */}
          {!searchQuery && category === 'national' && (
            <section className="mt-8 space-y-6">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xl font-extrabold text-brand-primary">
                    केंद्रशासित प्रदेश ब्रीफ़्स (15) — 1 जनवरी 2027
                  </h2>
                  <Link to="/states" className="text-xs font-bold text-brand-primary hover:underline">
                    सभी राज्य व UT देखें →
                  </Link>
                </div>
                <DailyBriefsGrid stories={dailyBriefs.uts} columns={2} />
              </div>
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-xl font-extrabold text-brand-charcoal">
                    प्रमुख राज्य अपडेट ({dailyBriefs.states.length})
                  </h2>
                  <Link to="/states" className="text-xs font-bold text-brand-primary hover:underline">
                    पूरा /states पेज →
                  </Link>
                </div>
                <DailyBriefsGrid stories={dailyBriefs.states} columns={2} />
              </div>
            </section>
          )}

          {!searchQuery && category === 'international' && (
            <section className="mt-8 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-brand-breaking">
                  भू-राजनीति व वैश्विक ब्रीफ़्स (15) — 1 जनवरी 2027
                </h2>
              </div>
              <DailyBriefsGrid stories={dailyBriefs.geopolitics} columns={2} />
            </section>
          )}
        </div>

        {/* Sidebar: AdSense Slot + Trending */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-16">
          <AdSlot variant="rectangle" />

          <div className="bg-white border border-brand-border rounded-xl shadow-card overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2 bg-brand-surface/50">
              <TrendingUp className="w-4 h-4 text-brand-breaking" />
              <h2 className="text-base font-extrabold text-brand-charcoal">
                ट्रेंडिंग / सबसे ज़्यादा पढ़ी गई
              </h2>
            </div>
            <ol className="divide-y divide-gray-100">
              {trending.map((item, idx) => (
                <li key={item.id}>
                  <Link
                    to={`/article/${item.slug}`}
                    className="flex items-start gap-2.5 px-4 py-3 hover:bg-brand-surface/70 transition-colors group"
                  >
                    <span className="text-base font-extrabold text-brand-primary num-tabular shrink-0 w-5">
                      {idx + 1}.
                    </span>
                    <span className="text-sm font-bold text-gray-900 group-hover:text-brand-primary leading-snug">
                      {item.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
}
