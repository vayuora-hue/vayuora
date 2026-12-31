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
  AlertCircle,
} from 'lucide-react';
import { CONSTITUENCIES, PARTIES, PARTY_META } from '../data/constituencies';
import nationalMaster from '../data/national/national-master.json';
import { usePageMeta } from '../utils/seo';
import AdSlot from '../components/AdSlot';
import JharkhandMlaSection from '../components/JharkhandMlaSection';

export default function ElectionsHubPage() {
  const [searchParams] = useSearchParams();
  const [activeAssembly, setActiveAssembly] = useState(
    searchParams.get('state') === 'JH' ? 'JH' : 'UP'
  );
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedParty, setSelectedParty] = useState('ALL');
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');
  const [scOnly, setScOnly] = useState(false);
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL | sitting | vacant

  usePageMeta({
    title: `UP 403 विधानसभा चुनाव डेटा हब (${CONSTITUENCIES.length} प्रोफ़ाइल लाइव)`,
    description:
      'उत्तर प्रदेश विधानसभा सीटों की खोजयोग्य निर्देशिका — AC 56–95, AC 108–153 व प्रमुख सीटों के विधायक प्रोफ़ाइल, संपत्ति, आपराधिक मामले व वोट शेयर।',
    canonicalPath: '/elections',
  });

  const districts = useMemo(() => {
    const uniq = Array.from(new Set(CONSTITUENCIES.map((c) => c.district))).sort((a, b) =>
      a.localeCompare(b, 'hi')
    );
    return ['ALL', ...uniq];
  }, []);

  const stats = useMemo(() => {
    const scCount = CONSTITUENCIES.filter((c) => c.isSc).length;
    const vacantCount = CONSTITUENCIES.filter((c) => c.termStatus === 'vacant').length;
    return { total: CONSTITUENCIES.length, scCount, vacantCount };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CONSTITUENCIES.filter((c) => {
      const partyMatch = selectedParty === 'ALL' || c.party === selectedParty;
      const districtMatch = selectedDistrict === 'ALL' || c.district === selectedDistrict;
      const scMatch = !scOnly || c.isSc;
      const statusMatch = statusFilter === 'ALL' || c.termStatus === statusFilter;
      const textMatch =
        !q ||
        c.acCode.includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        c.constituencyName.toLowerCase().includes(q) ||
        c.englishName.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.mlaName.toLowerCase().includes(q) ||
        c.party.toLowerCase().includes(q);
      return partyMatch && districtMatch && scMatch && statusMatch && textMatch;
    });
  }, [query, selectedParty, selectedDistrict, scOnly, statusFilter]);

  const hasActiveFilters =
    Boolean(query) || selectedParty !== 'ALL' || selectedDistrict !== 'ALL' || scOnly || statusFilter !== 'ALL';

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
              UP 403 Vidhan Sabha Static Database
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
              उत्तर प्रदेश विधानसभा चुनाव डेटा हब
            </h1>
            <p className="text-sm sm:text-base text-emerald-100 mt-2 leading-relaxed">
              विधानसभा संख्या (AC 56–95, AC 108–153 व अन्य प्रमुख सीटें), क्षेत्र का नाम, जिला, राजनीतिक दल, SC सुरक्षित वर्ग और रिक्त (Vacant) स्थिति के आधार पर विधायक प्रोफ़ाइल खोजें।
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-3.5 py-3 text-center">
              <p className="text-xl sm:text-2xl font-extrabold num-tabular">{stats.total}</p>
              <p className="text-[11px] text-emerald-100">लाइव प्रोफ़ाइल</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-3.5 py-3 text-center">
              <p className="text-xl sm:text-2xl font-extrabold num-tabular">{stats.scCount}</p>
              <p className="text-[11px] text-emerald-100">SC आरक्षित</p>
            </div>
            <div className="bg-red-500/25 backdrop-blur-sm border border-red-300/40 rounded-xl px-3.5 py-3 text-center">
              <p className="text-xl sm:text-2xl font-extrabold num-tabular">{stats.vacantCount}</p>
              <p className="text-[11px] text-red-100">रिक्त (Vacant)</p>
            </div>
          </div>
        </div>
      </section>

      {/* National Vidhan Sabha v1.0-national Index (Groups A, B, C, D) */}
      <section className="bg-white border border-brand-border rounded-xl shadow-card p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-brand-charcoal">
              नेशनल विधानसभा डेटा हब (28 राज्य + 3 UT विधानसभाएं)
            </h2>
            <p className="text-xs text-gray-500">
              स्कीमा: <code>{nationalMaster.schemaVersion}</code> • लाइव: <strong>झारखंड (81/81)</strong> एवं <strong>उत्तर प्रदेश ({CONSTITUENCIES.length}/403)</strong>
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveAssembly('UP')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition-colors ${
                activeAssembly === 'UP'
                  ? 'bg-brand-primary text-white border-brand-primary'
                  : 'bg-brand-surface text-gray-700 border-gray-200 hover:border-brand-primary'
              }`}
            >
              उत्तर प्रदेश ({CONSTITUENCIES.length}/403)
            </button>
            <button
              type="button"
              onClick={() => setActiveAssembly('JH')}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition-colors ${
                activeAssembly === 'JH'
                  ? 'bg-brand-primary text-white border-brand-primary'
                  : 'bg-brand-surface text-gray-700 border-gray-200 hover:border-brand-primary'
              }`}
            >
              झारखंड (81/81)
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {Object.entries(nationalMaster.groups).map(([gKey, group]) => (
            <div key={gKey} className="bg-brand-surface/70 border border-gray-200 rounded-lg p-3 space-y-1.5">
              <p className="font-extrabold text-brand-primary">{group.label}</p>
              <div className="flex flex-wrap gap-1">
                {group.states.map((st) => {
                  const clickable = st.stateCode === 'UP' || st.stateCode === 'JH';
                  const isCurrent = activeAssembly === st.stateCode;
                  return clickable ? (
                    <button
                      key={st.stateCode}
                      type="button"
                      onClick={() => setActiveAssembly(st.stateCode)}
                      className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors ${
                        isCurrent
                          ? 'bg-brand-primary text-white'
                          : 'bg-emerald-50 text-brand-primary border border-brand-primary/30 hover:bg-brand-primary hover:text-white'
                      }`}
                    >
                      {st.stateNameHi} ({st.loadedMembers})
                    </button>
                  ) : (
                    <span
                      key={st.stateCode}
                      className="px-1.5 py-0.5 rounded text-[11px] font-semibold bg-white border border-gray-200 text-gray-600"
                    >
                      {st.stateNameHi}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {activeAssembly === 'JH' ? (
        <JharkhandMlaSection />
      ) : (
        <>
      {/* Search & Filter Controls */}
      <section className="bg-white border border-brand-border rounded-xl shadow-card p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="AC नंबर (जैसे 56, 93, 146, 175), क्षेत्र, जिला या विधायक खोजें..."
              className="w-full h-11 pl-10 pr-4 text-sm sm:text-[15px] bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
            />
          </div>

          {/* District Dropdown */}
          <div className="md:col-span-3 relative">
            <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              aria-label="जिला चुनें"
              className="w-full h-11 pl-9 pr-3 text-sm font-semibold bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary cursor-pointer"
            >
              <option value="ALL">सभी जिले ({districts.length - 1})</option>
              {districts
                .filter((d) => d !== 'ALL')
                .map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="सीट स्थिति फ़िल्टर"
              className="w-full h-11 px-3 text-sm font-semibold bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary cursor-pointer"
            >
              <option value="ALL">सभी सीट स्थितियां</option>
              <option value="sitting">सिटिंग विधायक (Sitting)</option>
              <option value="vacant">रिक्त सीट (Vacant)</option>
            </select>
          </div>
        </div>

        {/* Party Filter Pills + SC Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-gray-500 mr-1">
            <Filter className="w-3.5 h-3.5" /> दल:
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

          <span className="w-px h-5 bg-gray-200 mx-1 hidden sm:inline-block" />

          <button
            type="button"
            onClick={() => setScOnly((v) => !v)}
            className={`px-3 py-1 rounded-full text-xs sm:text-[13px] font-bold border transition-all ${
              scOnly
                ? 'bg-indigo-700 text-white border-indigo-700 shadow-sm'
                : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:border-indigo-400'
            }`}
          >
            SC आरक्षित केवल
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter((s) => (s === 'vacant' ? 'ALL' : 'vacant'))}
            className={`px-3 py-1 rounded-full text-xs sm:text-[13px] font-bold border transition-all ${
              statusFilter === 'vacant'
                ? 'bg-brand-breaking text-white border-brand-breaking shadow-sm'
                : 'bg-red-50 text-brand-breaking border-red-200 hover:border-red-400'
            }`}
          >
            रिक्त / Vacant
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSelectedParty('ALL');
                setSelectedDistrict('ALL');
                setScOnly(false);
                setStatusFilter('ALL');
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
            पूरी प्रोफ़ाइल देखने के लिए किसी भी सीट पर क्लिक करें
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
              const isVacant = ac.termStatus === 'vacant';

              return (
                <Link
                  key={ac.acCode}
                  to={`/elections/${ac.slug}`}
                  className={`group bg-white border rounded-xl p-4 sm:p-5 shadow-card hover:shadow-card-hover transition-all flex flex-col justify-between ${
                    isVacant
                      ? 'border-red-300 hover:border-brand-breaking'
                      : 'border-brand-border hover:border-brand-primary/60'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-block text-xs font-extrabold text-brand-primary bg-brand-primary-light px-2 py-0.5 rounded num-tabular">
                          AC {ac.acCode}
                        </span>
                        {ac.isSc && (
                          <span className="inline-block text-[10.5px] font-extrabold text-indigo-800 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded">
                            SC
                          </span>
                        )}
                        {isVacant && (
                          <span className="inline-flex items-center gap-0.5 text-[10.5px] font-extrabold text-white bg-brand-breaking px-2 py-0.5 rounded">
                            <AlertCircle className="w-3 h-3" /> रिक्त
                          </span>
                        )}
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
                    <p className="text-xs font-semibold text-gray-500">{ac.district}</p>
                    <p className="text-sm font-bold text-gray-800 mt-1">
                      {isVacant ? 'पूर्व विधायक (दिवंगत): ' : 'विधायक: '}
                      <span className="text-brand-charcoal">{ac.mlaName}</span>
                    </p>

                    <div className="grid grid-cols-2 gap-2 mt-4 p-2.5 rounded-lg bg-brand-surface text-xs">
                      <div>
                        <p className="text-gray-500">जीत का अंतर</p>
                        <p className="font-extrabold text-gray-900 num-tabular truncate">{ac.margin}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">घोषित संपत्ति</p>
                        <p className="font-extrabold text-gray-900 num-tabular truncate">{ac.assetsDeclared}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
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
              कृपया AC 56, 79, 93, 110, 146 या 175 खोजकर देखें।
            </p>
          </div>
        )}
      </section>
        </>
      )}

      <AdSlot variant="banner" />

      {/* Amber Editor Disclaimer Box */}
      <div className="bg-amber-50 border border-amber-300 border-l-4 border-l-amber-500 rounded-xl p-4 sm:p-5 text-sm text-amber-950">
        <p className="font-extrabold mb-1">संपादकीय तथ्य-जांच व डेटा अस्वीकरण (Disclaimer)</p>
        <p className="leading-relaxed text-amber-900">
          इस डेटा हब में प्रदर्शित संपत्ति, आपराधिक मामले और शिक्षा संबंधी विवरण भारत निर्वाचन आयोग (ECI) के सार्वजनिक स्व-घोषित शपथपत्रों पर आधारित हैं। किसी भी अंतिम कानूनी या आधिकारिक संदर्भ के लिए कृपया निर्वाचन आयोग के मूल पोर्टल से पुष्टि करें।
        </p>
      </div>
    </div>
  );
}
