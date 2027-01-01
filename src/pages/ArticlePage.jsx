import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ChevronRight,
  Clock,
  User,
  CheckCircle2,
  Share2,
  Copy,
  Check,
  MessageCircle,
  TrendingUp,
} from 'lucide-react';
import { ARTICLES } from '../data/articles';
import { usePageMeta } from '../utils/seo';
import AdSlot from '../components/AdSlot';
import NewsCard from '../components/NewsCard';
import PhotoWatermark from '../components/PhotoWatermark';
import NotFoundView from '../components/NotFoundView';

export default function ArticlePage({ forcedSlug }) {
  const { slug: routeSlug } = useParams();
  const slug = forcedSlug || routeSlug;
  const [copied, setCopied] = useState(false);

  const article = ARTICLES.find((a) => a.slug === slug) || null;

  usePageMeta({
    title: article ? article.metaTitle || article.title : '404 — लेख नहीं मिला',
    description: article
      ? article.metaDescription || article.summary
      : 'यह लेख उपलब्ध नहीं है या हटा दिया गया है।',
    keywords: article?.keywords,
    canonicalPath: article ? article.canonicalPath || `/article/${article.slug}` : '',
    noindex: !article,
  });

  if (!article) {
    return (
      <NotFoundView
        title="लेख नहीं मिला"
        message="क्षमा करें, आप जिस समाचार या विशेष रिपोर्ट को खोज रहे हैं वह उपलब्ध नहीं है या हटा दी गई है।"
        backTo="/"
        backLabel="होम पेज पर जाएं"
      />
    );
  }

  const related = ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 4);
  const trending = ARTICLES.filter((a) => a.isTrending);

  const shareUrl =
    typeof window !== 'undefined'
      ? window.location.href
      : `https://www.vayuora.com/article/${article.slug}`;
  const shareText = encodeURIComponent(`${article.title} — Vayuora Media`);
  const encodedUrl = encodeURIComponent(shareUrl);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-3 sm:px-4 py-5 sm:py-7">
      {/* Breadcrumbs */}
      <nav aria-label="ब्रेडक्रम्ब" className="flex flex-wrap items-center gap-1.5 text-xs sm:text-[13px] text-gray-500 mb-4">
        <Link to="/" className="hover:text-brand-primary font-medium">
          होम
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/${article.category}`} className="hover:text-brand-primary font-medium">
          {article.categoryLabel}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-semibold text-gray-700 truncate max-w-[260px] sm:max-w-[420px]">
          {article.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Article Column */}
        <article className="lg:col-span-8 bg-white border border-brand-border rounded-xl shadow-card p-4 sm:p-6 lg:p-7">
          {/* Category Badge */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Link
              to={`/${article.category}`}
              className="text-xs font-extrabold text-brand-primary bg-brand-primary-light border border-brand-primary/20 px-2.5 py-0.5 rounded-full hover:bg-brand-primary hover:text-white transition-colors"
            >
              {article.categoryLabel}
            </Link>
            {article.subLabel && (
              <span className="text-xs font-semibold text-gray-500">{article.subLabel}</span>
            )}
          </div>

          {/* H1 Headline */}
          <h1 className="text-[24px] sm:text-[31px] lg:text-[35px] font-extrabold text-brand-charcoal leading-[1.24]">
            {article.title}
          </h1>

          {/* Summary Lead */}
          <p className="text-[16px] sm:text-[17.5px] text-gray-600 mt-3 leading-relaxed font-medium">
            {article.summary}
          </p>

          {/* Byline & Share Bar */}
          <div className="mt-4 pt-4 pb-4 border-y border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5 text-sm">
              <div className="w-9 h-9 rounded-full bg-brand-primary-light text-brand-primary flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-gray-900 leading-tight">{article.author}</p>
                <p className="text-xs text-gray-500 flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 num-tabular">
                  <span>{article.authorRole}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {article.publishedAt}
                  </span>
                </p>
              </div>
            </div>

            {/* Direct Share Buttons: WhatsApp, Facebook, X, Copy Link */}
            <div className="flex items-center gap-2 shrink-0" aria-label="लेख साझा करें">
              <span className="text-xs font-semibold text-gray-500 hidden xl:inline-flex items-center gap-1 mr-0.5">
                <Share2 className="w-3.5 h-3.5" /> शेयर:
              </span>
              <a
                href={`https://wa.me/?text=${shareText}%20${encodedUrl}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-[#25D366] hover:bg-[#1EB857] text-white text-xs font-bold transition-colors"
                aria-label="WhatsApp पर साझा करें"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">WhatsApp</span>
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-[#1877F2] hover:bg-[#1465CE] text-white text-xs font-extrabold transition-colors"
                aria-label="Facebook पर साझा करें"
              >
                f
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${shareText}&url=${encodedUrl}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center w-8 h-8 rounded-md bg-[#111827] hover:bg-black text-white text-xs font-extrabold transition-colors"
                aria-label="X (Twitter) पर साझा करें"
              >
                𝕏
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className={`inline-flex items-center gap-1 px-2.5 h-8 rounded-md border text-xs font-bold transition-colors ${
                  copied
                    ? 'bg-brand-primary-light border-brand-primary text-brand-primary'
                    : 'bg-brand-surface border-gray-300 text-gray-700 hover:border-brand-primary'
                }`}
                aria-label="लिंक कॉपी करें"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'कॉपी हुआ' : 'लिंक'}</span>
              </button>
            </div>
          </div>

          {/* Lead Image */}
          <figure className="mt-5">
            <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-gray-100">
              <img
                src={article.image}
                alt={article.title}
                className={`w-full h-full object-cover ${article.isPortrait ? 'object-top' : ''}`}
              />
              {!article.hideWatermark && (
                <PhotoWatermark variant={article.watermarkVariant || 'badge'} size="lg" />
              )}
            </div>
            {(article.imageCaption || article.imageCredit) && (
              <figcaption className="text-xs text-gray-500 mt-2 italic flex flex-wrap items-center gap-x-2 gap-y-0.5">
                {article.imageCaption && <span>{article.imageCaption}</span>}
                {article.imageCredit && (
                  <span className="not-italic text-[11px] text-gray-400">
                    फ़ोटो:{' '}
                    {article.imageSource ? (
                      <a
                        href={article.imageSource}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline hover:text-brand-primary"
                      >
                        {article.imageCredit}
                      </a>
                    ) : (
                      article.imageCredit
                    )}
                    {article.imageLicense ? ` (${article.imageLicense}, Wikimedia Commons)` : ' (Wikimedia Commons)'}
                  </span>
                )}
              </figcaption>
            )}
          </figure>

          {/* खास बातें (Highlights Box) */}
          {article.highlights && article.highlights.length > 0 && (
            <div className="mt-6 bg-brand-primary-light/70 border border-brand-primary/25 border-l-4 border-l-brand-primary rounded-lg p-4">
              <h2 className="text-[16px] font-extrabold text-brand-primary mb-2">
                खास बातें
              </h2>
              <ul className="space-y-1.5 text-[14.5px] sm:text-[15px] text-gray-800">
                {article.highlights.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-primary shrink-0 mt-1" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Article Body: Structured Sections (when present) OR Standard Paragraphs */}
          {Array.isArray(article.sections) && article.sections.length > 0 ? (
            <div className="mt-6 space-y-6 text-[16.5px] sm:text-[17.5px] leading-[1.85] text-gray-800">
              {article.sections.map((sec, idx) => (
                <section key={sec.heading} className="space-y-3.5">
                  <h2 className="bg-brand-primary text-white text-[17px] sm:text-[19px] font-extrabold px-4 py-2.5 rounded-lg">
                    {sec.heading}
                  </h2>
                  {sec.paragraphs.map((para, pIdx) => (
                    <p key={pIdx}>{para}</p>
                  ))}
                  {Array.isArray(sec.bullets) && sec.bullets.length > 0 && (
                    <ul className="list-disc pl-6 space-y-2 text-[16px] sm:text-[17px] text-gray-800 marker:text-brand-primary">
                      {sec.bullets.map((item, bIdx) => (
                        <li key={bIdx}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {sec.table && (
                    <div className="border border-gray-200 rounded-xl overflow-hidden my-3">
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                          <thead className="bg-brand-primary-light text-brand-primary text-xs sm:text-[13px] font-extrabold border-b border-brand-primary/20">
                            <tr>
                              {sec.table.headers.map((h) => (
                                <th key={h} className="px-4 py-2.5">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200 bg-white">
                            {sec.table.rows.map((row, rIdx) => (
                              <tr key={rIdx} className="hover:bg-brand-surface/50">
                                {row.map((cell, cIdx) => (
                                  <td key={cIdx} className={`px-4 py-2.5 ${cIdx === 0 ? 'font-bold text-brand-charcoal' : 'text-gray-700'}`}>
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                  {idx === 1 && <AdSlot variant="inArticle" className="my-4" />}
                </section>
              ))}
            </div>
          ) : (
            <div className="mt-6 space-y-4 text-[16.5px] sm:text-[17.5px] leading-[1.85] text-gray-800">
              {article.body.map((paragraph, idx) => (
                <React.Fragment key={idx}>
                  <p>{paragraph}</p>
                  {idx === 1 && <AdSlot variant="inArticle" className="my-5" />}
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Quick Jump to UP Election Data Hub */}
          <div className="mt-7 p-4 rounded-xl bg-brand-surface border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-brand-primary">चुनाव डेटा हब</p>
              <p className="text-sm font-bold text-gray-900">
                उत्तर प्रदेश 403 विधानसभा सीटों के विधायक, वोट शेयर व शपथपत्र विवरण देखें।
              </p>
            </div>
            <Link
              to="/elections"
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-brand-primary hover:bg-brand-primary-dark text-white text-sm font-bold whitespace-nowrap transition-colors"
            >
              डेटा हब खोलें →
            </Link>
          </div>
        </article>

        {/* Sidebar */}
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

          <AdSlot variant="rectangle" />
        </aside>
      </div>

      {/* Related Stories Grid */}
      <section aria-label="संबंधित खबरें" className="mt-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[20px] font-extrabold text-brand-primary flex items-center gap-2">
            <span className="w-1.5 h-5 bg-brand-primary rounded-full inline-block" aria-hidden="true" />
            संबंधित खबरें
          </h2>
          <Link to="/" className="text-sm font-bold text-gray-700 hover:text-brand-primary">
            होमपेज →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {related.map((item) => (
            <NewsCard key={item.id} article={item} compact />
          ))}
        </div>
      </section>
    </div>
  );
}
