import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ChevronRight,
  ShieldCheck,
  Clock,
  CheckSquare,
  Copy,
  Check,
  ArrowLeft,
  User,
} from 'lucide-react';
import { CONSTITUENCIES, PARTY_META } from '../data/constituencies';
import { ARTICLES } from '../data/articles';
import { usePageMeta } from '../utils/seo';
import AdSlot from '../components/AdSlot';

export default function MlaProfilePage() {
  const { acCode } = useParams();
  const [copied, setCopied] = useState(false);

  const ac =
    CONSTITUENCIES.find((c) => c.acCode === String(acCode).replace(/\D/g, '')) ||
    CONSTITUENCIES[0];

  const pMeta = PARTY_META[ac.party] || {
    bg: '#F3F4F6',
    color: '#374151',
    border: '#D1D5DB',
    fullName: ac.party,
  };
  const isVerified = ac.verificationLevel === 'verified';

  usePageMeta({
    title: `AC ${ac.acCode} ${ac.constituencyName}: ${ac.mlaName} का चुनावी प्रदर्शन`,
    description: `${ac.constituencyName} (AC ${ac.acCode}) विधानसभा प्रोफ़ाइल: विधायक ${ac.mlaName}, जीत का अंतर ${ac.margin}, वोट शेयर ${ac.voteShare}%, घोषित संपत्ति ${ac.assetsDeclared} व 2012–2022 चुनाव इतिहास।`,
    canonicalPath: `/elections/${ac.acCode}`,
  });

  const shareUrl =
    typeof window !== 'undefined'
      ? window.location.href
      : `https://www.vayuora.com/elections/${ac.acCode}`;
  const shareTitle = `AC ${ac.acCode} ${ac.constituencyName}: ${ac.mlaName} का चुनावी प्रदर्शन — Vayuora Media`;
  const shareText = encodeURIComponent(shareTitle);
  const encodedUrl = encodeURIComponent(shareUrl);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Fallback silently
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Auto-generate crisp Hindi bullet highlights if not explicitly provided
  const highlights =
    ac.highlights && ac.highlights.length > 0
      ? ac.highlights
      : [
          `${ac.electionYear} विधानसभा चुनाव में ${ac.mlaName} (${ac.party}) ने ${ac.margin} मतों के अंतर से जीत दर्ज की।`,
          `${ac.constituencyName} सीट पर कुल ${ac.voteShare}% वोट शेयर के साथ ${ac.winnerVotes.toLocaleString('en-IN')} मत प्राप्त हुए।`,
          `ECI शपथपत्र के अनुसार कुल घोषित संपत्ति ${ac.assetsDeclared}, देनदारी ${ac.liabilities} और आपराधिक मामले ${ac.criminalCases} हैं।`,
        ];

  // Exact 4 KPI cards matching Stitch UI screenshot order
  const kpis = [
    {
      label: 'घोषित संपत्ति',
      value: ac.assetsDeclared,
      valueClass: 'text-brand-charcoal',
    },
    {
      label: 'कुल देनदारी',
      value: ac.liabilities,
      valueClass: 'text-brand-charcoal',
    },
    {
      label: 'जीत का अंतर',
      value: ac.margin,
      valueClass: 'text-brand-primary',
    },
    {
      label: 'आपराधिक मामले',
      value: ac.criminalCases === 0 ? '0 लंबित' : `${ac.criminalCases} लंबित`,
      valueClass: ac.criminalCases === 0 ? 'text-brand-charcoal' : 'text-brand-breaking',
    },
  ];

  const nearbySeats = CONSTITUENCIES.filter((c) => c.acCode !== ac.acCode).slice(0, 3);
  const relatedStories = ARTICLES.filter(
    (a) => a.category === 'politics' || a.isLead
  ).slice(0, 2);

  return (
    <div className="max-w-[1320px] mx-auto px-3 sm:px-4 py-5 sm:py-7">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Editorial Content Column (Matches Stitch UI) */}
        <article className="lg:col-span-8 bg-white border border-brand-border rounded-2xl shadow-card p-4 sm:p-6 lg:p-7 space-y-6">
          {/* Breadcrumbs */}
          <nav
            aria-label="ब्रेडक्रम्ब"
            className="flex flex-wrap items-center gap-1.5 text-xs sm:text-[13px] text-gray-500"
          >
            <Link to="/" className="hover:text-brand-primary font-medium">
              होम
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to="/elections" className="hover:text-brand-primary font-medium">
              चुनाव डेटा हब
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-gray-700 num-tabular">
              AC {ac.acCode} {ac.constituencyName}
            </span>
          </nav>

          {/* Editorial H1 Headline */}
          <div>
            <h1 className="text-[24px] sm:text-[30px] lg:text-[34px] font-extrabold text-brand-charcoal leading-[1.24]">
              AC {ac.acCode} {ac.constituencyName}: {ac.mlaName} का चुनावी प्रदर्शन, घोषित संपत्ति और 2012–2022 का पूरा लेखा-जोखा
            </h1>

            {/* Meta Byline & Share Pills Bar */}
            <div className="mt-4 pt-3 pb-3 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-[12.5px] sm:text-[13px] text-gray-600 font-medium num-tabular">
                रिपोर्ट: <strong className="text-gray-800">Vayuora डेटा डेस्क (रांची / लखनऊ)</strong>
                <span className="mx-1.5 text-gray-300">•</span>
                अपडेट: 30 दिसं 2026
              </p>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0" aria-label="रिपोर्ट साझा करें">
                <a
                  href={`https://wa.me/?text=${shareText}%20${encodedUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 rounded border border-gray-200 bg-white hover:border-[#25D366] hover:text-[#1A9E4B] text-[12px] font-bold text-gray-700 transition-colors"
                >
                  WhatsApp
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 rounded border border-gray-200 bg-white hover:border-[#1877F2] hover:text-[#1877F2] text-[12px] font-bold text-gray-700 transition-colors"
                >
                  Facebook
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?text=${shareText}&url=${encodedUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-2.5 py-1 rounded border border-gray-200 bg-white hover:border-black hover:text-black text-[12px] font-bold text-gray-700 transition-colors"
                >
                  X (Twitter)
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border text-[12px] font-bold transition-colors ${
                    copied
                      ? 'bg-brand-primary-light border-brand-primary text-brand-primary'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-brand-primary'
                  }`}
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {copied ? 'कॉपी' : 'लिंक'}
                </button>
              </div>
            </div>
          </div>

          {/* खास बातें (Highlights Box) */}
          <section
            aria-label="खास बातें"
            className="bg-brand-primary-light/65 border border-brand-primary/20 rounded-xl p-4 sm:p-5"
          >
            <h2 className="text-[16px] font-extrabold text-brand-primary mb-2">खास बातें</h2>
            <ul className="space-y-1.5 text-[14.5px] text-gray-800 list-disc pl-5 marker:text-brand-primary">
              {highlights.map((item, idx) => (
                <li key={idx} className="leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          </section>

          {/* MLA Profile Header Card (with Portrait Avatar + ECI Verification Pill) */}
          <section className="bg-brand-surface/50 border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              {/* Portrait Placeholder (swap with ac.portrait when live photo is provided) */}
              {ac.portrait ? (
                <img
                  src={ac.portrait}
                  alt={ac.mlaName}
                  className="w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-xl object-cover border border-gray-200 shrink-0 bg-white"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-xl bg-gradient-to-br from-brand-primary to-brand-primary-dark text-white flex flex-col items-center justify-center shrink-0 shadow-sm"
                >
                  <User className="w-7 h-7 opacity-90" />
                  <span className="text-[10px] font-bold tracking-wider opacity-90 num-tabular">
                    AC {ac.acCode}
                  </span>
                </div>
              )}

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-extrabold text-brand-charcoal bg-white border border-gray-200 px-2 py-0.5 rounded num-tabular">
                    AC {ac.acCode}
                  </span>
                  <span
                    className="text-[11px] font-extrabold px-2 py-0.5 rounded border"
                    style={{
                      backgroundColor: pMeta.bg,
                      color: pMeta.color,
                      borderColor: pMeta.border,
                    }}
                  >
                    {ac.party}
                  </span>
                  <span className="text-[12px] font-semibold text-gray-500">
                    • 18वीं विधानसभा
                  </span>
                </div>
                <p className="text-lg sm:text-xl font-extrabold text-brand-charcoal truncate">
                  {ac.mlaName} <span className="text-gray-400 font-normal">•</span>{' '}
                  {ac.constituencyName}
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full shrink-0 self-start sm:self-center border ${
                isVerified
                  ? 'bg-brand-primary-light text-brand-primary border-brand-primary/25'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {isVerified ? (
                <ShieldCheck className="w-4 h-4" />
              ) : (
                <Clock className="w-4 h-4" />
              )}
              {isVerified ? 'सत्यापित (ECI)' : ac.verificationStatus}
            </span>
          </section>

          {/* 4 KPI Cards Row */}
          <section aria-label="मुख्य चुनावी संकेतक" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {kpis.map((kpi) => (
              <div
                key={kpi.label}
                className="bg-brand-surface/70 border border-gray-200 rounded-xl px-3.5 py-3"
              >
                <p className="text-[11.5px] sm:text-xs font-semibold text-gray-500">{kpi.label}</p>
                <p className={`text-[18px] sm:text-[21px] font-extrabold mt-1 num-tabular ${kpi.valueClass}`}>
                  {kpi.value}
                </p>
              </div>
            ))}
          </section>

          {/* एक नजर में Key-Value Table */}
          <section aria-label="एक नजर में">
            <h2 className="text-[19px] sm:text-[21px] font-extrabold text-brand-primary mb-3">
              एक नजर में
            </h2>
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <dl className="divide-y divide-gray-200 text-sm sm:text-[14.5px]">
                {ac.glance.map((row) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-1 sm:grid-cols-12"
                  >
                    <dt className="sm:col-span-4 bg-brand-surface/80 px-4 py-2.5 sm:py-3 font-semibold text-gray-600">
                      {row.label}
                    </dt>
                    <dd className="sm:col-span-8 bg-white px-4 py-2.5 sm:py-3 font-bold text-brand-charcoal num-tabular">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* 2022 चुनाव वोट शेयर Horizontal Bar Chart Card */}
          <section
            aria-label="2022 चुनाव वोट शेयर"
            className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-[18px] sm:text-[20px] font-extrabold text-brand-charcoal">
                {ac.electionYear} चुनाव वोट शेयर
              </h2>
              <span className="text-xs font-semibold text-gray-500 num-tabular">
                कुल वैध मत: {ac.totalVotesPolled.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="space-y-4">
              {ac.voteDistribution2022.map((row) => (
                <div key={row.party}>
                  <div className="flex items-baseline justify-between gap-2 text-[13.5px] sm:text-sm mb-1.5">
                    <span className="font-bold text-gray-900 truncate">
                      {row.candidate}{' '}
                      <span className="font-semibold text-gray-600">({row.party})</span>
                    </span>
                    <span className="font-extrabold text-gray-900 shrink-0 num-tabular">
                      {row.share}%{' '}
                      <span className="font-semibold text-gray-500 text-xs sm:text-[13px]">
                        ({row.votes.toLocaleString('en-IN')})
                      </span>
                    </span>
                  </div>
                  <div className="w-full h-2.5 sm:h-3 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.min(100, Math.max(2, row.share))}%`,
                        backgroundColor: row.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 2012–2022 चुनाव इतिहास Table */}
          <section aria-label="2012–2022 चुनाव इतिहास">
            <h2 className="text-[18px] sm:text-[20px] font-extrabold text-brand-primary mb-3">
              2012–2022 चुनाव इतिहास
            </h2>
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-brand-surface text-gray-600 text-xs uppercase border-b border-gray-200">
                    <tr>
                      <th className="px-4 py-2.5 font-bold">वर्ष</th>
                      <th className="px-4 py-2.5 font-bold">विजेता प्रत्याशी</th>
                      <th className="px-4 py-2.5 font-bold">दल</th>
                      <th className="px-4 py-2.5 font-bold">प्राप्त मत</th>
                      <th className="px-4 py-2.5 font-bold">जीत का अंतर</th>
                      <th className="px-4 py-2.5 font-bold">वोट शेयर</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 num-tabular bg-white">
                    {ac.history.map((h) => {
                      const hp = PARTY_META[h.party] || {
                        bg: '#F3F4F6',
                        color: '#374151',
                        border: '#D1D5DB',
                      };
                      return (
                        <tr key={h.year} className="hover:bg-brand-surface/50">
                          <td className="px-4 py-3 font-extrabold text-brand-primary">{h.year}</td>
                          <td className="px-4 py-3 font-bold text-gray-900">{h.winner}</td>
                          <td className="px-4 py-3">
                            <span
                              className="inline-block text-[11px] font-extrabold px-2 py-0.5 rounded border"
                              style={{
                                backgroundColor: hp.bg,
                                color: hp.color,
                                borderColor: hp.border,
                              }}
                            >
                              {h.party}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-semibold text-gray-800">{h.votes}</td>
                          <td className="px-4 py-3 font-semibold text-emerald-700">{h.margin}</td>
                          <td className="px-4 py-3 font-bold text-gray-900">{h.share}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Amber संपादकीय तथ्य-जांच (Fact-Check Verification) Box */}
          <section
            aria-label="संपादकीय तथ्य-जांच व अस्वीकरण"
            className="bg-amber-50 border border-amber-300/90 rounded-xl p-4 sm:p-5"
          >
            <div className="flex items-start gap-2.5">
              <CheckSquare className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-950 space-y-1">
                <h2 className="font-extrabold text-[15px]">
                  संपादकीय तथ्य-जांच (Fact-Check Verification)
                </h2>
                <p className="leading-relaxed text-amber-900">
                  सभी चुनावी आंकड़े, संपत्ति विवरण और आपराधिक रिकॉर्ड भारत निर्वाचन आयोग (ECI) के 2022 स्व-घोषित फॉर्म-20 व फॉर्म-26 शपथपत्रों पर आधारित हैं। किसी भी संशोधन या आपत्ति हेतु कृपया{' '}
                  <a href="mailto:vayuoragst@gmail.com" className="underline font-bold">
                    vayuoragst@gmail.com
                  </a>{' '}
                  पर संपर्क करें।
                </p>
              </div>
            </div>
          </section>

          {/* Back to Directory */}
          <div className="pt-2">
            <Link
              to="/elections"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-primary hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              UP 403 विधानसभा निर्देशिका पर वापस जाएं
            </Link>
          </div>
        </article>

        {/* Right Sidebar (Matching Stitch UI) */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-16">
          <AdSlot variant="rectangle" labelOverride="300 × 250 AdSense विज्ञापन" />

          <section className="bg-white border border-brand-border rounded-xl shadow-card overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <h2 className="text-[16px] font-extrabold text-brand-primary">
                संबंधित खबरें व नज़दीकी सीटें
              </h2>
            </div>
            <ul className="divide-y divide-gray-100">
              {nearbySeats.map((s) => (
                <li key={s.acCode}>
                  <Link
                    to={`/elections/${s.acCode}`}
                    className="block px-4 py-3 hover:bg-brand-surface/70 transition-colors group"
                  >
                    <p className="text-[14px] font-bold text-brand-charcoal group-hover:text-brand-primary leading-snug">
                      AC {s.acCode} {s.constituencyName}: {s.electionYear} में {s.party} की जीत का पूरा विश्लेषण
                    </p>
                  </Link>
                </li>
              ))}
              {relatedStories.map((story) => (
                <li key={story.id}>
                  <Link
                    to={`/article/${story.slug}`}
                    className="block px-4 py-3 hover:bg-brand-surface/70 transition-colors group"
                  >
                    <p className="text-[14px] font-bold text-brand-charcoal group-hover:text-brand-primary leading-snug line-clamp-2">
                      {story.title}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <AdSlot variant="rectangle" labelOverride="300 × 250 AdSense विज्ञापन" />
        </aside>
      </div>
    </div>
  );
}
