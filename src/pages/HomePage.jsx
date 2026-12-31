import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ARTICLES } from '../data/articles';
import dailyBriefs from '../data/dailyBriefs.json';
import { usePageMeta } from '../utils/seo';
import DistrictWidget from '../components/DistrictWidget';
import WebStoriesCarousel from '../components/WebStoriesCarousel';
import NewsCard from '../components/NewsCard';
import PhotoWatermark from '../components/PhotoWatermark';
import AdSlot from '../components/AdSlot';
import DailyBriefsGrid from '../components/DailyBriefsGrid';
import LiveFeedPanel from '../components/LiveFeedPanel';
import CricketScoreWidget from '../components/widgets/CricketScoreWidget';
import BullionWidget from '../components/widgets/BullionWidget';
import FiiDiiSection from '../components/widgets/FiiDiiSection';
import WidgetErrorBoundary from '../components/widgets/WidgetErrorBoundary';

function CategorySection({ title, to, categorySlug, articles }) {
  if (!articles.length) return null;
  const target = to || `/${categorySlug}`;
  return (
    <section aria-label={title}>
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <h2 className="text-[19px] sm:text-[21px] font-extrabold text-brand-primary flex items-center gap-2">
          <span className="w-1.5 h-5 bg-brand-primary rounded-full inline-block" aria-hidden="true" />
          {title}
        </h2>
        <Link
          to={target}
          className="inline-flex items-center gap-1 text-[13px] font-bold text-gray-700 hover:text-brand-primary transition-colors"
        >
          सभी खबरें पढ़ें <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {articles.map((art) => (
          <NewsCard key={art.id} article={art} compact />
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  usePageMeta({
    title: 'होम — झारखंड, यूपी व देश-दुनिया की ताज़ा हिंदी खबरें',
    description:
      'Vayuora Media (www.vayuora.com) — रांची, झारखंड से ताज़ा समाचार, ब्रेकिंग न्यूज़, राजनीति, खेल, मनोरंजन और उत्तर प्रदेश 403 विधानसभा चुनाव डेटा हब।',
    canonicalPath: '/',
  });

  const leadArticle = ARTICLES.find((a) => a.isLead) || ARTICLES[0];
  const latestNews = ARTICLES.filter((a) => a.isLatest);
  const liveUpdatedLabel = '1 जनवरी 2027';
  const trendingNews = ARTICLES.filter((a) => a.isTrending)
    .sort((a, b) => (a.trendingRank || 99) - (b.trendingRank || 99))
    .slice(0, 8);
  const specialArticles = ARTICLES.filter((a) => a.isSpecial).slice(0, 4);

  const jharkhandNews = ARTICLES.filter((a) => a.category === 'local').slice(0, 4);
  const politicsNews = ARTICLES.filter((a) => a.category === 'politics').slice(0, 4);
  const sportsNews = ARTICLES.filter((a) => a.category === 'sports').slice(0, 4);
  const entertainmentNews = ARTICLES.filter((a) => a.category === 'entertainment').slice(0, 4);

  return (
    <div className="max-w-[1320px] mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-6 sm:space-y-8">
      {/* Master Digest Feature Strip: 100 Top Stories (1 Jan 2027) */}
      <Link
        to="/roundup/2027/100-top-news-stories-ranchi-jharkhand-india-world-jan-1-2027"
        className="group relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-[#0A1624] via-[#111827] to-[#0B2B1C] text-white rounded-xl px-4 py-3 sm:px-5 sm:py-3.5 border border-emerald-800/40 border-l-4 border-l-brand-breaking shadow-[0_6px_20px_-6px_rgba(13,92,52,0.35)] hover:shadow-[0_10px_28px_-6px_rgba(234,88,12,0.3)] transition-all"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-orange-400/50 via-white/25 to-emerald-400/50"
        />
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-brand-breaking text-white px-2 py-0.5 rounded shrink-0">
            विशेष संकलन
          </span>
          <span className="text-[14px] sm:text-[15.5px] font-extrabold leading-snug group-hover:text-emerald-300 transition-colors">
            100 प्रमुख समाचार (1 जनवरी 2027): राष्ट्रीय, बैंकिंग-साइबर, झारखंड, रांची, जिले, खेल व विश्व बुलेटिन
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-300 group-hover:translate-x-0.5 transition-transform whitespace-nowrap shrink-0">
          सभी 100 खबरें पढ़ें <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </Link>

      {/* 1. High-Density 3-Column Hero Grid */}
      <section aria-label="प्रमुख व ताज़ा समाचार" className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        {/* Left Column: ताज़ा खबरें / लाइव अपडेट्स */}
        <aside className="order-2 lg:order-1 lg:col-span-3 glossy-card border border-gray-200/80 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-brand-primary-light/60 to-white">
            <div>
              <h2 className="text-[16.5px] font-extrabold text-brand-primary leading-tight">
                ताज़ा खबरें
              </h2>
              <p className="text-[10.5px] text-gray-500 num-tabular mt-0.5">
                अंतिम अपडेट: {liveUpdatedLabel}
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-white bg-brand-breaking px-2 py-0.5 rounded shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" aria-hidden="true" />
              लाइव
            </span>
          </div>
          <ul className="divide-y divide-gray-100">
            {latestNews.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/article/${item.slug}`}
                  className="block px-4 py-3 hover:bg-brand-surface/70 transition-colors group"
                >
                  <p className="text-[11.5px] font-semibold text-gray-500 num-tabular mb-1 flex items-center justify-between gap-2">
                    <span className="text-brand-primary font-bold notranslate" translate="no">
                      Vayuora Media
                    </span>
                    <span>{item.latestTime} IST</span>
                  </p>
                  <h3 className="text-[14px] font-bold text-brand-charcoal leading-snug group-hover:text-brand-primary transition-colors line-clamp-2">
                    {item.title}
                  </h3>
                </Link>
              </li>
            ))}
          </ul>
          <div className="px-4 py-2.5 bg-brand-surface/60 border-t border-gray-100">
            <Link
              to="/national?state=झारखंड"
              className="text-[12.5px] font-bold text-brand-primary hover:underline inline-flex items-center gap-1"
            >
              और ताज़ा खबरें <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </aside>

        {/* Center Column: Big Lead Story */}
        <article className="order-1 lg:order-2 lg:col-span-6 glossy-card border border-gray-200/80 hover:border-brand-primary/30 rounded-xl overflow-hidden transition-all duration-300">
          <Link to={`/article/${leadArticle.slug}`} className="block group">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-gray-100">
              <img
                src={leadArticle.image}
                alt={leadArticle.title}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
              <PhotoWatermark variant={leadArticle.watermarkVariant || 'badge'} size="lg" />
            </div>
            <div className="p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="inline-block text-[11.5px] font-extrabold text-brand-primary bg-brand-primary-light border border-brand-primary/20 px-2.5 py-0.5 rounded-full">
                  लीड स्टोरी
                </span>
                <span className="text-[12.5px] font-semibold text-gray-600">
                  {leadArticle.categoryLabel} • {leadArticle.subLabel}
                </span>
              </div>
              <h1 className="text-[24px] sm:text-[30px] lg:text-[32px] font-extrabold text-brand-charcoal leading-[1.22] group-hover:text-brand-primary transition-colors">
                {leadArticle.title}
              </h1>
              <p className="text-[14.5px] sm:text-[15.5px] text-gray-600 mt-2.5 leading-relaxed line-clamp-2">
                {leadArticle.summary}
              </p>
              <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-gray-500">
                <span className="font-semibold text-gray-700">{leadArticle.author}</span>
                <span className="num-tabular">{leadArticle.publishedAt}</span>
              </div>
            </div>
          </Link>
        </article>

        {/* Right Column: सबसे ज़्यादा पढ़ी गई / ट्रेंडिंग */}
        <aside className="order-3 lg:col-span-3 glossy-card border border-gray-200/80 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-orange-50/70 to-white">
            <h2 className="text-[16.5px] font-extrabold text-brand-charcoal">
              ट्रेंडिंग / सबसे ज़्यादा पढ़ी गई
            </h2>
          </div>
          <ol className="divide-y divide-gray-100">
            {trendingNews.map((item, idx) => (
              <li key={item.id}>
                <Link
                  to={`/article/${item.slug}`}
                  className="flex items-start gap-2.5 px-4 py-3 hover:bg-brand-surface/70 transition-colors group"
                >
                  <span className="text-[16px] font-extrabold text-brand-primary num-tabular leading-tight shrink-0 w-5">
                    {idx + 1}.
                  </span>
                  <h3 className="text-[14.5px] font-bold text-brand-charcoal leading-snug group-hover:text-brand-primary transition-colors">
                    {item.title}
                  </h3>
                </Link>
              </li>
            ))}
          </ol>
        </aside>
      </section>

      {/* 2. Interactive District Filter & UP AC 403 Quick Jump Widget */}
      <DistrictWidget />

      {/* 2a. Auto-Updated Live News Wire (165+ RSS Headlines — Category & State Tabs) */}
      <LiveFeedPanel />

      {/* 2b. Live Pulse Utilities Band: Cricket Scoreboard + Bullion Rates */}
      <section aria-label="लाइव क्रिकेट स्कोर व सर्राफा भाव" className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
        <div className="lg:col-span-7 flex flex-col">
          <WidgetErrorBoundary>
            <CricketScoreWidget wide />
          </WidgetErrorBoundary>
        </div>
        <div className="lg:col-span-5 flex flex-col">
          <WidgetErrorBoundary>
            <BullionWidget />
          </WidgetErrorBoundary>
        </div>
      </section>

      {/* 2c. Quick Utility Shortcuts: Indian Railways IRCTC + Jharkhand 81 MLAs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <Link
          to="/railway"
          className="group bg-brand-charcoal hover:bg-[#1a2436] text-white rounded-xl p-4 flex items-center justify-between gap-3 border-l-4 border-brand-primary shadow-card transition-colors"
        >
          <div>
            <p className="text-[11px] font-bold text-emerald-300 uppercase tracking-wide">
              रेलवे यूटिलिटी • IRCTC
            </p>
            <p className="text-base font-extrabold mt-0.5">
              लाइव ट्रेन स्टेटस, सीट उपलब्धता व बुकिंग
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-emerald-300 group-hover:translate-x-1 transition-transform shrink-0" />
        </Link>
        <Link
          to="/elections?state=JH"
          className="group bg-brand-primary hover:bg-brand-primary-dark text-white rounded-xl p-4 flex items-center justify-between gap-3 border-l-4 border-amber-300 shadow-card transition-colors"
        >
          <div>
            <p className="text-[11px] font-bold text-amber-200 uppercase tracking-wide">
              झारखंड विधानसभा 2026–2027
            </p>
            <p className="text-base font-extrabold mt-0.5">
              सभी 81 विधायकों की पूरी सूची व पार्टी टैली
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-amber-200 group-hover:translate-x-1 transition-transform shrink-0" />
        </Link>
      </div>

      {/* 3. Featured Row: झारखंड, यूपी व नेशनल विशेष (mirrors Stitch UI Screenshot 2) */}
      <section aria-label="झारखंड, यूपी व नेशनल विशेष">
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <h2 className="text-[19px] sm:text-[21px] font-extrabold text-brand-primary flex items-center gap-2">
            <span className="w-1.5 h-5 bg-brand-primary rounded-full inline-block" aria-hidden="true" />
            झारखंड, यूपी व नेशनल विशेष
          </h2>
          <Link
            to="/national"
            className="inline-flex items-center gap-1 text-[13px] font-bold text-gray-700 hover:text-brand-primary transition-colors"
          >
            सभी खबरें पढ़ें <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {specialArticles.map((art) => (
            <NewsCard key={art.id} article={art} compact />
          ))}
        </div>
      </section>

      {/* 4. Video / Web Stories 9:16 Carousel */}
      <WebStoriesCarousel />

      {/* Inline Mid-page CLS-Safe Ad Slot */}
      <AdSlot variant="banner" />

      {/* 5. Category News Grids (झारखंड under National, राजनीति, खेल, मनोरंजन) */}
      <div className="space-y-8">
        <CategorySection
          title="नेशनल • झारखंड विशेष"
          to="/national?state=झारखंड"
          articles={jharkhandNews}
        />
        <CategorySection title="राजनीति" categorySlug="politics" articles={politicsNews} />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[19px] sm:text-[21px] font-extrabold text-brand-primary flex items-center gap-2">
                <span className="w-1.5 h-5 bg-brand-primary rounded-full inline-block" aria-hidden="true" />
                खेल
              </h2>
              <Link to="/sports" className="text-[13px] font-bold text-gray-700 hover:text-brand-primary">
                और पढ़ें →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {sportsNews.map((art) => (
                <NewsCard key={art.id} article={art} compact />
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[19px] sm:text-[21px] font-extrabold text-brand-primary flex items-center gap-2">
                <span className="w-1.5 h-5 bg-brand-primary rounded-full inline-block" aria-hidden="true" />
                मनोरंजन
              </h2>
              <Link to="/entertainment" className="text-[13px] font-bold text-gray-700 hover:text-brand-primary">
                और पढ़ें →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {entertainmentNews.map((art) => (
                <NewsCard key={art.id} article={art} compact />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 6. Daily Briefs Showcase (1 जनवरी 2027 — 45 Original Stories) */}
      <section aria-label="डेली ब्रीफ़्स 1 जनवरी 2027" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[19px] sm:text-[22px] font-extrabold text-brand-primary flex items-center gap-2">
              <span className="w-1.5 h-5 bg-brand-breaking rounded-full inline-block" aria-hidden="true" />
              डेली ब्रीफ़्स • 1 जनवरी 2027 (राज्य, UT व भू-राजनीति)
            </h2>
            <p className="text-xs sm:text-[13px] text-gray-500 mt-0.5">
              45 संक्षिप्त, मूल हिंदी समाचार ब्रीफ़्स — खास बातें सहित
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <Link to="/states" className="px-3 py-1 rounded-full bg-brand-primary-light text-brand-primary hover:bg-brand-primary hover:text-white transition-colors">
              राज्य व UT (30) →
            </Link>
            <Link to="/international" className="px-3 py-1 rounded-full bg-red-50 text-brand-breaking hover:bg-brand-breaking hover:text-white transition-colors">
              भू-राजनीति (15) →
            </Link>
          </div>
        </div>
        <DailyBriefsGrid
          stories={[
            ...dailyBriefs.states.slice(0, 3),
            ...dailyBriefs.uts.slice(0, 3),
            ...dailyBriefs.geopolitics.slice(0, 3),
          ]}
          columns={3}
        />
      </section>

      {/* 6b. Rashifal 2027 & Panchang / Shubh Muhurat Strip */}
      <section
        aria-label="वार्षिक राशिफल 2027 व पंचांग"
        className="bg-gradient-to-r from-brand-charcoal via-[#1e2923] to-brand-breaking text-white rounded-2xl p-5 sm:p-6 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <span className="inline-block text-[11px] font-extrabold bg-white/15 border border-white/25 text-amber-200 px-2.5 py-0.5 rounded-full">
            अंक ज्योतिष वर्ष 11 / 2 • आज का पंचांग • शुभ मुहूर्त
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold">
            राशिफल 2027, आज का पंचांग व जनवरी शुभ मुहूर्त
          </h2>
          <p className="text-xs sm:text-sm text-orange-100">
            ग्रह गोचर, 2 अगस्त 2027 आंशिक सूर्य ग्रहण, अभिजीत मुहूर्त, राहुकाल और विवाह/गृह प्रवेश तिथियां एक जगह देखें।
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/panchang"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-brand-breaking hover:bg-amber-100 font-extrabold text-sm whitespace-nowrap transition-colors"
          >
            पंचांग व मुहूर्त →
          </Link>
          <Link
            to="/rashifal/2027"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary-dark text-white font-extrabold text-sm whitespace-nowrap transition-colors"
          >
            राशिफल 2027 <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 7. Dedicated FII / DII Flows & Market Analysis Section (Above Footer) */}
      <WidgetErrorBoundary>
        <FiiDiiSection />
      </WidgetErrorBoundary>
    </div>
  );
}
