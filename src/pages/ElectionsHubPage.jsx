import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  ShieldCheck,
  Clock,
  ChevronRight,
  BarChart3,
  MapPin,
  Filter,
} from 'lucide-react';
import { CONSTITUENCIES, PARTIES, PARTY_META } from '../data/constituencies';
import { usePageMeta } from '../utils/seo';
import AdSlot from '../components/AdSlot';

export default function ElectionsHubPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedParty, setSelectedParty] = useState('ALL');
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');

  usePageMeta({
    title: 'UP 403 विधानसभा चुनाव डेटा हब',
    description:
      'उत्तर प्रदेश 403 विधानसभा सीटों की खोजयोग्य निर्देशिका — विधायक प्रोफ़ाइल, 2022 वोट शेयर, घोषित संपत्ति, आपराधिक मामले व 2012–2022 इतिहास।',
    canonicalPath: '/elections',
  });

  const districts = useMemo(() => {
    const uniq = Array.from(new Set(CONSTITUENCIES.map((c) => c.district)));
    return ['ALL', ...uniq];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CONSTITUENCIES.filter((c) => {
      const partyMatch = selectedParty === 'ALL' || c.party === selectedParty;
      const districtMatch = selectedDistrict === 'ALL' || c.district === selectedDistrict;
      const textMatch =
        !q ||
        c.acCode.includes(q) ||
        c.constituencyName.toLowerCase().includes(q) ||
        c.englishName.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.mlaName.toLowerCase().includes(q) ||
        c.englishMlaName.toLowerCase().includes(q) ||
        c.party.toLowerCase().includes(q);
      return partyMatch && districtMatch && textMatch;
    });
  }, [query, selectedParty, selectedDistrict]);

  return (
    <div className="max-w-[1320px] mx-auto px-3 sm:px-4 py-5 sm:py-7 space-y-6">
      {/* Breadcrumbs */}
      <nav aria-label="ब्रेडक्रम्ब" className="flex items-center gap-1.5 text-xs sm:text-[13px] text-gray-500">
        <Link to="/" className="hover:text-brand-primary font-medium">
          होम
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-bold text-brand-primary">चुनाव डेटा हब (UP 403)</span>
      </nav>

      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-brand-primary via-brand-primary to-brand-primary-dark text-white rounded-2xl p-5 sm:p-7 shadow-card">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 border border-white/25 px-3 py-1 rounded-full mb-3">
              <BarChart3 className="w-3.5 h-3.5" />
              UP 403 Vidhan Sabha Data Hub
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
              उत्तर प्रदेश विधानसभा चुनाव डेटा हब
            </h1>
            <p className="text-sm sm:text-base text-emerald-100 mt-2 leading-relaxed">
              विधानसभा संख्या (AC), क्षेत्र का नाम, जिला या राजनीतिक दल (BJP, SP, BSP, INC, AD-S) के आधार पर विधायक प्रोफ़ाइल, 2022 वोट शेयर, संपत्ति और 2012–2022 का चुनाव इतिहास खोजें।
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 shrink-0">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 text-center">
              <p className="text-xl sm:text-2xl font-extrabold num-tabular">403</p>
              <p className="text-[11.5px] text-emerald-100">कुल विधानसभा सीटें</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 text-center">
              <p className="text-xl sm:text-2xl font-extrabold num-tabular">{CONSTITUENCIES.length}</p>
              <p className="text-[11.5px] text-emerald-100">सक्रिय नमूना प्रोफ़ाइल</p>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filter Controls */}
      <section className="bg-white border border-brand-border rounded-xl shadow-card p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="AC नंबर (जैसे 175, 200, 204, 205), क्षेत्र, जिला या विधायक का नाम खोजें..."
              className="w-full h-11 pl-10 pr-4 text-sm sm:text-[15px] bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
            />
          </div>

          {/* District Dropdown */}
          <div className="md:col-span-4 relative">
            <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              aria-label="जिला चुनें"
              className="w-full h-11 pl-9 pr-3 text-sm font-semibold bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary cursor-pointer"
            >
              <option value="ALL">सभी जिले (All Districts)</option>
              {districts
                .filter((d) => d !== 'ALL')
                .map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
            </select>
          </div>
        </div>

        {/* Party Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-gray-500 mr-1">
            <Filter className="w-3.5 h-3.5" /> दल फ़िल्टर:
          </span>
          {PARTIES.map((p) => {
            const active = selectedParty === p.code;
            return (
              <button
                key={p.code}
                type="button"
                onClick={() => setSelectedParty(p.code)}
                className={`px-3 py-1 rounded-full text-xs sm:text-[13px] font-bold border transition-all ${
                  active
                    ? 'bg-brand-primary text-white border-brand-primary shadow-sm'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-brand-primary/60'
                }`}
              >
                {p.label}
              </button>
            );
          })}
          {(query || selectedParty !== 'ALL' || selectedDistrict !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedParty('ALL');
                setSelectedDistrict('ALL');
              }}
              className="ml-auto text-xs font-bold text-brand-breaking hover:underline"
            >
              फ़िल्टर रीसेट करें
            </button>
          )}
        </div>
      </section>

      {/* Constituency Directory Grid */}
      <section aria-label="विधानसभा क्षेत्र सूची">
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-lg font-extrabold text-brand-charcoal num-tabular">
            दिखाए जा रहे रिकॉर्ड: <span className="text-brand-primary">{filtered.length}</span>
          </h2>
          <span className="text-xs text-gray-500">
            प्रोफ़ाइल देखने के लिए किसी भी सीट कार्ड पर क्लिक करें
          </span>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((ac) => {
              const pMeta = PARTY_META[ac.party] || {
                bg: '#F3F4F6',
                color: '#374151',
                border: '#D1D5DB',
              };
              const isVerified = ac.verificationLevel === 'verified';

              return (
                <Link
                  key={ac.acCode}
                  to={`/elections/${ac.acCode}`}
                  className="group bg-white border border-brand-border hover:border-brand-primary/60 rounded-xl p-4 sm:p-5 shadow-card hover:shadow-card-hover transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-block text-xs font-extrabold text-brand-primary bg-brand-primary-light px-2 py-0.5 rounded num-tabular">
                          AC {ac.acCode}
                        </span>
                        <span className="text-xs text-gray-500 ml-2">{ac.district}</span>
                      </div>
                      <span
                        className="text-xs font-extrabold px-2.5 py-0.5 rounded border shrink-0"
                        style={{
                          backgroundColor: pMeta.bg,
                          color: pMeta.color,
                          borderColor: pMeta.border,
                        }}
                      >
                        {ac.party}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-extrabold text-brand-charcoal mt-2.5 group-hover:text-brand-primary transition-colors">
                      {ac.constituencyName}
                    </h3>
                    <p className="text-sm font-bold text-gray-700 mt-0.5">
                      विधायक: <span className="text-brand-charcoal">{ac.mlaName}</span>
                    </p>

                    <div className="grid grid-cols-2 gap-2 mt-4 p-2.5 rounded-lg bg-brand-surface text-xs">
                      <div>
                        <p className="text-gray-500">जीत का अंतर</p>
                        <p className="font-extrabold text-gray-900 num-tabular">{ac.margin}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">वोट शेयर</p>
                        <p className="font-extrabold text-gray-900 num-tabular">{ac.voteShare}%</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                        isVerified
                          ? 'bg-brand-primary-light text-brand-primary'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {isVerified ? (
                        <ShieldCheck className="w-3.5 h-3.5" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" />
                      )}
                      {ac.verificationStatus}
                    </span>
                    <span className="text-xs font-bold text-brand-primary group-hover:translate-x-0.5 transition-transform">
                      प्रोफ़ाइल देखें →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="bg-white border border-brand-border rounded-xl p-8 text-center">
            <p className="text-base font-bold text-gray-800">
              इस फ़िल्टर के अनुसार कोई विधानसभा सीट नहीं मिली।
            </p>
            <p className="text-sm text-gray-500 mt-1">
              कृपया AC 175, 200, 204, 205, 110 या 322 खोजकर देखें।
            </p>
          </div>
        )}
      </section>

      <AdSlot variant="banner" />

      {/* Amber Editor Disclaimer Box */}
      <div className="bg-amber-50 border border-amber-300 border-l-4 border-l-amber-500 rounded-xl p-4 sm:p-5 text-sm text-amber-950">
        <p className="font-extrabold mb-1">संपादकीय तथ्य-जांच व डेटा अस्वीकरण (Disclaimer)</p>
        <p className="leading-relaxed text-amber-900">
          इस डेटा हब में प्रदर्शित संपत्ति, आपराधिक मामले और शिक्षा संबंधी विवरण भारत निर्वाचन आयोग (ECI) के 2022 विधानसभा चुनाव के स्व-घोषित शपथपत्रों पर आधारित हैं। यह एक नमूना प्रदर्शन संस्करण है; किसी भी अंतिम कानूनी या आधिकारिक संदर्भ के लिए कृपया निर्वाचन आयोग के मूल पोर्टल से पुष्टि करें।
        </p>
      </div>
    </div>
  );
}
