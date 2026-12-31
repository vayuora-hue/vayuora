import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Search, MapPin, Newspaper } from 'lucide-react';
import dailyBriefs from '../data/dailyBriefs.json';
import { usePageMeta } from '../utils/seo';
import DailyBriefsGrid from '../components/DailyBriefsGrid';
import AdSlot from '../components/AdSlot';

export default function StatesPage() {
  const [segment, setSegment] = useState('ALL'); // ALL | states | uts
  const [regionFilter, setRegionFilter] = useState('ALL');
  const [query, setQuery] = useState('');

  usePageMeta({
    title: 'राज्य व केंद्रशासित प्रदेश — डेली ब्रीफ़्स (1 जनवरी 2027)',
    description:
      'उत्तर प्रदेश, बिहार, तमिलनाडु, कर्नाटक, महाराष्ट्र, मध्य प्रदेश, पश्चिम बंगाल, असम, अरुणाचल प्रदेश, दिल्ली, जम्मू-कश्मीर, लद्दाख और चंडीगढ़ के 30 प्रमुख अपडेट।',
    canonicalPath: '/states',
  });

  const allRegional = useMemo(() => [...dailyBriefs.states, ...dailyBriefs.uts], []);

  const regionTags = useMemo(() => {
    const pool =
      segment === 'states'
        ? dailyBriefs.states
        : segment === 'uts'
        ? dailyBriefs.uts
        : allRegional;
    return ['ALL', ...Array.from(new Set(pool.map((s) => s.region_tag)))];
  }, [segment, allRegional]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRegional.filter((s) => {
      const segOk = segment === 'ALL' || s.segment === segment;
      const regOk = regionFilter === 'ALL' || s.region_tag === regionFilter;
      const txtOk =
        !q ||
        s.headline_hi.toLowerCase().includes(q) ||
        s.summary_hi.toLowerCase().includes(q) ||
        s.region_tag.toLowerCase().includes(q);
      return segOk && regOk && txtOk;
    });
  }, [allRegional, segment, regionFilter, query]);

  return (
    <div className="max-w-[1320px] mx-auto px-3 sm:px-4 py-5 sm:py-7 space-y-6">
      <nav aria-label="ब्रेडक्रम्ब" className="flex items-center gap-1.5 text-xs sm:text-[13px] text-gray-500">
        <Link to="/" className="hover:text-brand-primary font-medium">
          होम
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-bold text-brand-primary">राज्य व केंद्रशासित प्रदेश</span>
      </nav>

      {/* Banner */}
      <section className="bg-brand-charcoal text-white rounded-2xl p-5 sm:p-6 border-b-4 border-brand-primary flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-brand-primary px-3 py-1 rounded-full mb-2.5">
            <Newspaper className="w-3.5 h-3.5" /> डेली ब्रीफ़्स • 1 जनवरी 2027
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            राज्य व केंद्रशासित प्रदेश समाचार ब्रीफ़्स
          </h1>
          <p className="text-sm text-gray-300 mt-1">
            प्रमुख राज्यों (15) और केंद्रशासित प्रदेशों (15) के 1 जनवरी 2027 से प्रभावी नीतिगत व क्षेत्रीय अपडेट।
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="bg-white/10 rounded-xl px-4 py-2.5 text-center border border-white/15">
            <p className="text-xl font-extrabold num-tabular">{dailyBriefs.states.length}</p>
            <p className="text-[11px] text-emerald-200">राज्य अपडेट</p>
          </div>
          <div className="bg-white/10 rounded-xl px-4 py-2.5 text-center border border-white/15">
            <p className="text-xl font-extrabold num-tabular">{dailyBriefs.uts.length}</p>
            <p className="text-[11px] text-blue-200">केंद्रशासित प्रदेश</p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="bg-white border border-brand-border rounded-xl shadow-card p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'ALL', label: `सभी (${allRegional.length})` },
              { id: 'states', label: `राज्य (${dailyBriefs.states.length})` },
              { id: 'uts', label: `केंद्रशासित प्रदेश (${dailyBriefs.uts.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setSegment(tab.id);
                  setRegionFilter('ALL');
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold border transition-colors ${
                  segment === tab.id
                    ? 'bg-brand-primary text-white border-brand-primary'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-brand-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="relative flex-1 sm:max-w-xs sm:ml-auto">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="राज्य, शहर या विषय खोजें..."
              className="w-full h-9 pl-9 pr-3 text-sm bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <MapPin className="w-3.5 h-3.5 text-brand-primary shrink-0 mr-1" />
          {regionTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setRegionFilter(tag)}
              className={`px-2.5 py-1 rounded-full text-[11.5px] font-bold border whitespace-nowrap shrink-0 transition-colors ${
                regionFilter === tag
                  ? 'bg-brand-charcoal text-white border-brand-charcoal'
                  : 'bg-brand-surface text-gray-700 border-gray-200 hover:border-brand-primary'
              }`}
            >
              {tag === 'ALL' ? 'सभी क्षेत्र' : tag}
            </button>
          ))}
        </div>
      </section>

      <DailyBriefsGrid stories={filtered} columns={3} />

      <AdSlot variant="banner" />
    </div>
  );
}
