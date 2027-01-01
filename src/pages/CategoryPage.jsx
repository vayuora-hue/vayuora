import React, { useMemo, useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { ChevronRight, TrendingUp, MapPin } from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { ARTICLES } from '../data/articles';
import dailyBriefs from '../data/dailyBriefs.json';
import stateBatches from '../data/stateBatches.json';
import { usePageMeta } from '../utils/seo';
import NewsCard from '../components/NewsCard';
import AdSlot from '../components/AdSlot';
import DailyBriefsGrid from '../components/DailyBriefsGrid';
import CricketScoreWidget from '../components/widgets/CricketScoreWidget';
import WidgetErrorBoundary from '../components/widgets/WidgetErrorBoundary';
import NotFoundView from '../components/NotFoundView';

// Normalize Hindi state name mapping across articles, stateBatches, and dailyBriefs
function normalizeStateLabel(item) {
  if (item.category === 'local') return 'झारखंड';
  return item.region_tag || item.stateLabel || 'नेशनल';
}

export default function CategoryPage() {
  const { category } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || '';
  const stateParam = searchParams.get('state') || 'ALL';

  const isNationalHub = category === 'national' || category === 'local';
  const [selectedState, setSelectedState] = useState(
    category === 'local' ? 'झारखंड' : stateParam
  );

  // Sync state selector when route/query changes
  useEffect(() => {
    if (category === 'local') {
      setSelectedState('झारखंड');
    } else if (category === 'national') {
      setSelectedState(searchParams.get('state') || 'ALL');
    } else {
      setSelectedState('ALL');
    }
  }, [category, searchParams]);

  const meta =
    category === 'local'
      ? {
          label: 'नेशनल व राज्य — झारखंड',
          shortLabel: 'झारखंड',
          description: 'रांची, जमशेदपुर, धनबाद, बोकारो समेत पूरे झारखंड व देश के सभी राज्यों के ताज़ा समाचार।',
        }
      : CATEGORY_MAP[category] || {
          label: category || 'समाचार',
          shortLabel: category || 'समाचार',
          description: 'Vayuora Media के ताज़ा और विश्वसनीय हिंदी समाचार।',
        };

  const isKnownCategory =
    category === 'local' || Boolean(CATEGORY_MAP[category]) || Boolean(searchQuery);

  usePageMeta({
    title: !isKnownCategory
      ? '404 — पृष्ठ नहीं मिला'
      : searchQuery
      ? `"${searchQuery}" खोज परिणाम`
      : isNationalHub && selectedState !== 'ALL'
      ? `${selectedState} समाचार — नेशनल डेस्क`
      : meta.label,
    description: !isKnownCategory ? 'यह श्रेणी पृष्ठ उपलब्ध नहीं है।' : meta.description,
    canonicalPath: isKnownCategory ? `/${category}` : '',
    noindex: !isKnownCategory || Boolean(searchQuery),
  });

  // Collect verified state dispatches (AP, AR, AS, BR, etc.)
  const verifiedDispatches = useMemo(() => {
    const out = [];
    Object.entries(stateBatches.states || {}).forEach(([stateSlug, items]) => {
      const stateLabel = stateBatches.state_labels?.[stateSlug] || stateSlug;
      items.forEach((item) => {
        if (item.status === 'verified_brief') {
          out.push({
            ...item,
            segment: 'states',
            region_tag: stateLabel,
            stateLabel,
            author: item.author || 'Vayuora Media',
          });
        }
      });
    });
    return out;
  }, []);

  // Build clickable State pill list for /national (Jharkhand first, then all active states & UTs)
  const stateOptions = useMemo(() => {
    const set = new Set(['झारखंड']);
    verifiedDispatches.forEach((d) => set.add(d.stateLabel));
    dailyBriefs.states.forEach((s) => set.add(s.region_tag));
    dailyBriefs.uts.forEach((u) => set.add(u.region_tag));
    return ['ALL', ...Array.from(set)];
  }, [verifiedDispatches]);

  // Unified articles for National / Local hub vs standard category
  const displayArticles = useMemo(() => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return ARTICLES.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.categoryLabel.toLowerCase().includes(q)
      );
    }

    if (isNationalHub) {
      const pool = ARTICLES.filter((a) => a.category === 'national' || a.category === 'local');
      if (selectedState === 'ALL') return pool;
      if (selectedState === 'झारखंड') {
        return ARTICLES.filter((a) => a.category === 'local');
      }
      return pool.filter((a) => {
        const hay = `${a.title} ${a.summary} ${a.subLabel || ''} ${a.categoryLabel || ''}`;
        return hay.includes(selectedState);
      });
    }

    const exact = ARTICLES.filter((a) => a.category === category);
    const supplemental =
      exact.length < 4
        ? ARTICLES.filter((a) => a.category !== category).slice(0, 4 - exact.length)
        : [];
    return [...exact, ...supplemental];
  }, [category, isNationalHub, searchQuery, selectedState]);

  // Filtered daily briefs & verified state dispatches for /national
  const filteredDispatches = useMemo(() => {
    if (!isNationalHub || searchQuery) return [];
    if (selectedState === 'ALL') return verifiedDispatches;
    return verifiedDispatches.filter((d) => d.stateLabel === selectedState);
  }, [isNationalHub, searchQuery, selectedState, verifiedDispatches]);

  const filteredDailyBriefs = useMemo(() => {
    if (!isNationalHub || searchQuery) return [];
    const pool = [...dailyBriefs.states, ...dailyBriefs.uts];
    if (selectedState === 'ALL') return pool;
    return pool.filter((b) => b.region_tag === selectedState);
  }, [isNationalHub, searchQuery, selectedState]);

  const handleSelectState = (st) => {
    setSelectedState(st);
    if (category === 'national') {
      if (st === 'ALL') {
        setSearchParams({});
      } else {
        setSearchParams({ state: st });
      }
    }
  };

  const trending = ARTICLES.filter((a) => a.isTrending);

  if (!isKnownCategory) {
    return (
      <NotFoundView
        title="पृष्ठ नहीं मिला (Page Not Found)"
        message="क्षमा करें, यह श्रेणी या पेज उपलब्ध नहीं है।"
        backTo="/"
        backLabel="होम पेज पर जाएं"
      />
    );
  }

  return (
    <div className="max-w-[1320px] mx-auto px-3 sm:px-4 py-5 sm:py-7">
      {/* Breadcrumbs */}
      <nav aria-label="ब्रेडक्रम्ब" className="flex items-center gap-1.5 text-xs sm:text-[13px] text-gray-500 mb-3">
        <Link to="/" className="hover:text-brand-primary font-medium">
          होम
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        {isNationalHub && selectedState !== 'ALL' ? (
          <>
            <Link to="/national" className="hover:text-brand-primary font-medium">
              नेशनल व राज्य
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-bold text-brand-primary">{selectedState}</span>
          </>
        ) : (
          <span className="font-bold text-brand-primary">
            {searchQuery ? `खोज: "${searchQuery}"` : meta.label}
          </span>
        )}
      </nav>

      {/* Page Heading Banner */}
      <div className="bg-white border border-brand-border rounded-xl p-4 sm:p-5 mb-5 shadow-card border-l-4 border-l-brand-primary">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal">
          {searchQuery
            ? `"${searchQuery}" के लिए खोज परिणाम`
            : isNationalHub && selectedState !== 'ALL'
            ? `${selectedState} — ताज़ा समाचार`
            : meta.label}
        </h1>
        <p className="text-sm sm:text-[15px] text-gray-600 mt-1">{meta.description}</p>

        {/* Clickable State Selector INSIDE National Column */}
        {isNationalHub && !searchQuery && (
          <div className="mt-4 pt-3.5 border-t border-gray-100">
            <p className="text-xs font-extrabold text-gray-500 mb-2 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-brand-primary" />
              राज्य / केंद्रशासित प्रदेश चुनें (नाम पर क्लिक करें):
            </p>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {stateOptions.map((st) => {
                const active = selectedState === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => handleSelectState(st)}
                    className={`px-3 py-1 rounded-full text-xs sm:text-[13px] font-bold border transition-all ${
                      active
                        ? 'bg-brand-primary text-white border-brand-primary shadow-sm'
                        : st === 'झारखंड'
                        ? 'bg-emerald-50 text-brand-primary border-brand-primary/30 hover:bg-brand-primary hover:text-white'
                        : 'bg-brand-surface text-gray-700 border-gray-200 hover:border-brand-primary hover:text-brand-primary'
                    }`}
                  >
                    {st === 'ALL' ? 'सभी राज्य व UT' : st}
                  </button>
                );
              })}
            </div>
          </div>
        )}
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
        <div className="lg:col-span-8 space-y-7">
          {/* Primary News Cards */}
          {displayArticles.length > 0 && (
            <section>
              {isNationalHub && selectedState !== 'ALL' && (
                <h2 className="text-lg font-extrabold text-brand-primary mb-3">
                  {selectedState} की प्रमुख खबरें ({displayArticles.length})
                </h2>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                {displayArticles.map((art) => (
                  <NewsCard key={art.id} article={art} />
                ))}
              </div>
            </section>
          )}

          {/* Verified Bureau Dispatches (Andhra, Arunachal, Assam, Bihar, etc.) */}
          {filteredDispatches.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg sm:text-xl font-extrabold text-brand-primary">
                  {selectedState === 'ALL'
                    ? `सत्यापित राज्य ब्यूरो डिस्पैच (${filteredDispatches.length})`
                    : `${selectedState} ब्यूरो अपडेट (${filteredDispatches.length})`}
                </h2>
                <Link to="/states" className="text-xs font-bold text-brand-primary hover:underline">
                  सभी राज्य हब →
                </Link>
              </div>
              <DailyBriefsGrid stories={filteredDispatches} columns={2} />
            </section>
          )}

          {/* Daily Briefs (States + UTs) */}
          {filteredDailyBriefs.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg sm:text-xl font-extrabold text-brand-charcoal">
                  {selectedState === 'ALL'
                    ? `राज्य व केंद्रशासित प्रदेश ब्रीफ़्स (${filteredDailyBriefs.length})`
                    : `${selectedState} ब्रीफ़्स (${filteredDailyBriefs.length})`}
                </h2>
              </div>
              <DailyBriefsGrid stories={filteredDailyBriefs} columns={2} />
            </section>
          )}

          {/* Geopolitics on /international */}
          {!searchQuery && category === 'international' && (
            <section className="space-y-4">
              <h2 className="text-xl font-extrabold text-brand-breaking">
                भू-राजनीति व वैश्विक ब्रीफ़्स (15) — 1 जनवरी 2027
              </h2>
              <DailyBriefsGrid stories={dailyBriefs.geopolitics} columns={2} />
            </section>
          )}

          {/* Empty state only when NOTHING matches */}
          {displayArticles.length === 0 &&
            filteredDispatches.length === 0 &&
            filteredDailyBriefs.length === 0 &&
            category !== 'international' && (
              <div className="bg-white border border-brand-border rounded-xl p-8 text-center">
                <p className="text-base font-bold text-gray-800">
                  {selectedState !== 'ALL'
                    ? `"${selectedState}" के लिए अभी कोई नई खबर उपलब्ध नहीं है।`
                    : 'इस खोज से जुड़ा कोई समाचार नहीं मिला।'}
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectState('ALL')}
                  className="inline-block mt-3 text-sm font-bold text-brand-primary hover:underline"
                >
                  सभी राज्यों की खबरें देखें
                </button>
              </div>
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
