import React, { useState, useMemo } from 'react';
import { Search, ShieldCheck, AlertCircle, Star, Users } from 'lucide-react';
import jhData from '../data/national/group-B/jharkhand.json';

const JH_PARTY_STYLE = {
  JMM: { bg: '#ECFDF5', color: '#047857', border: '#6EE7B7' },
  BJP: { bg: '#FFF7ED', color: '#C2410C', border: '#FDBA74' },
  INC: { bg: '#EFF6FF', color: '#1D4ED8', border: '#93C5FD' },
  RJD: { bg: '#F0FDF4', color: '#15803D', border: '#86EFAC' },
  'CPI(ML)L': { bg: '#FEF2F2', color: '#B91C1C', border: '#FCA5A5' },
  AJSU: { bg: '#FEFCE8', color: '#A16207', border: '#FDE047' },
  'LJP(RV)': { bg: '#FAF5FF', color: '#7E22CE', border: '#D8B4FE' },
  JLKM: { bg: '#F1F5F9', color: '#334155', border: '#CBD5E1' },
  'JD(U)': { bg: '#ECFEFF', color: '#0E7490', border: '#67E8F9' },
};

export default function JharkhandMlaSection() {
  const [query, setQuery] = useState('');
  const [party, setParty] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const meta = jhData.stateMeta;
  const members = jhData.members;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      const pOk = party === 'ALL' || m.election.party === party;
      const cOk = category === 'ALL' || m.category === category;
      const sOk =
        statusFilter === 'ALL' ||
        (statusFilter === 'close' && m.status.includes('Close')) ||
        (statusFilter === 'vacant' && m.status.startsWith('Vacant')) ||
        (statusFilter === 'bypoll' && m.status.includes('By-poll'));
      const qOk =
        !q ||
        String(m.id) === q ||
        m.constituencyCode.toLowerCase().includes(q) ||
        m.constituency.toLowerCase().includes(q) ||
        m.district.toLowerCase().includes(q) ||
        m.election.winnerName.toLowerCase().includes(q) ||
        m.election.party.toLowerCase().includes(q);
      return pOk && cOk && sOk && qOk;
    });
  }, [members, query, party, category, statusFilter]);

  return (
    <div className="space-y-5">
      {/* Leadership & Summary Strip */}
      <section className="bg-white border border-brand-border rounded-2xl shadow-card p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-brand-primary-light/70 border border-brand-primary/20 rounded-xl p-3.5">
            <p className="text-[11px] font-bold text-brand-primary uppercase">Chief Minister</p>
            <p className="text-base font-extrabold text-brand-charcoal mt-0.5">
              {meta.leadership.chiefMinister.name}{' '}
              <span className="text-xs font-bold text-gray-600">
                ({meta.leadership.chiefMinister.party})
              </span>
            </p>
          </div>
          <div className="bg-brand-surface border border-gray-200 rounded-xl p-3.5">
            <p className="text-[11px] font-bold text-gray-500 uppercase">Speaker</p>
            <p className="text-base font-extrabold text-brand-charcoal mt-0.5">
              {meta.leadership.speaker.name}{' '}
              <span className="text-xs font-bold text-gray-600">
                ({meta.leadership.speaker.party})
              </span>
            </p>
          </div>
          <div className="bg-orange-50 border border-orange-200 rounded-xl p-3.5">
            <p className="text-[11px] font-bold text-orange-700 uppercase">Leader of Opposition</p>
            <p className="text-base font-extrabold text-brand-charcoal mt-0.5">
              {meta.leadership.leaderOfOpposition.name}{' '}
              <span className="text-xs font-bold text-gray-600">
                ({meta.leadership.leaderOfOpposition.party})
              </span>
            </p>
          </div>
        </div>

        {/* Party Tally Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-gray-500 mr-1">
            <Users className="w-3.5 h-3.5" /> Party Tally ({meta.activeSeats} Active / {meta.vacantSeats} Vacant):
          </span>
          <button
            type="button"
            onClick={() => setParty('ALL')}
            className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ${
              party === 'ALL'
                ? 'bg-brand-primary text-white border-brand-primary'
                : 'bg-white text-gray-700 border-gray-200 hover:border-brand-primary'
            }`}
          >
            सभी (81)
          </button>
          {meta.partyTally.map((pt) => {
            const st = JH_PARTY_STYLE[pt.party] || { bg: '#F3F4F6', color: '#374151', border: '#D1D5DB' };
            const active = party === pt.party;
            return (
              <button
                key={pt.party}
                type="button"
                onClick={() => setParty(pt.party)}
                className={`px-2.5 py-1 rounded-full text-xs font-extrabold border transition-all num-tabular ${
                  active ? 'ring-2 ring-brand-primary ring-offset-1' : ''
                }`}
                style={{ backgroundColor: st.bg, color: st.color, borderColor: st.border }}
              >
                {pt.party}: {pt.seats}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-gray-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          <strong>Note:</strong> {meta.note}
        </p>
      </section>

      {/* Search & Category / Status Filters */}
      <section className="bg-white border border-brand-border rounded-xl shadow-card p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="AC (1–81), क्षेत्र, जिला या विधायक का नाम खोजें..."
            className="w-full h-10 pl-9 pr-3 text-sm bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {['ALL', 'GEN', 'ST', 'SC'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                category === cat
                  ? 'bg-brand-charcoal text-white border-brand-charcoal'
                  : 'bg-brand-surface text-gray-700 border-gray-200'
              }`}
            >
              {cat === 'ALL' ? 'सभी वर्ग' : cat}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setStatusFilter((s) => (s === 'close' ? 'ALL' : 'close'))}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
              statusFilter === 'close'
                ? 'bg-amber-600 text-white border-amber-600'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}
          >
            Close Contest
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter((s) => (s === 'vacant' ? 'ALL' : 'vacant'))}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
              statusFilter === 'vacant'
                ? 'bg-brand-breaking text-white border-brand-breaking'
                : 'bg-red-50 text-brand-breaking border-red-200'
            }`}
          >
            Vacant
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter((s) => (s === 'bypoll' ? 'ALL' : 'bypoll'))}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
              statusFilter === 'bypoll'
                ? 'bg-blue-700 text-white border-blue-700'
                : 'bg-blue-50 text-blue-800 border-blue-200'
            }`}
          >
            2025 By-poll
          </button>
        </div>
      </section>

      {/* Results Table */}
      <div className="bg-white border border-brand-border rounded-2xl shadow-card overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between text-sm">
          <span className="font-extrabold text-brand-charcoal num-tabular">
            झारखंड विधानसभा — प्रदर्शित सीटें: <span className="text-brand-primary">{filtered.length}</span> / 81
          </span>
          <span className="text-xs text-gray-500">Author: Vayuora Media</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-brand-charcoal text-white text-xs uppercase">
              <tr>
                <th className="px-3 py-3 font-bold">#</th>
                <th className="px-3 py-3 font-bold">Constituency</th>
                <th className="px-3 py-3 font-bold">Cat</th>
                <th className="px-3 py-3 font-bold">District</th>
                <th className="px-3 py-3 font-bold">MLA Name</th>
                <th className="px-3 py-3 font-bold">Party</th>
                <th className="px-3 py-3 font-bold text-right">Margin</th>
                <th className="px-3 py-3 font-bold">Role / Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((m) => {
                const st = JH_PARTY_STYLE[m.election.party] || {
                  bg: '#F3F4F6',
                  color: '#374151',
                  border: '#D1D5DB',
                };
                const isVacant = m.status.startsWith('Vacant');
                const isClose = m.status.includes('Close');
                const isSpecialRole = m.profile.role && m.profile.role !== 'MLA';

                return (
                  <tr
                    key={m.id}
                    className={
                      isVacant
                        ? 'bg-red-50/70 hover:bg-red-50'
                        : isClose
                        ? 'bg-amber-50/60 hover:bg-amber-50'
                        : 'hover:bg-brand-surface/60'
                    }
                  >
                    <td className="px-3 py-2.5 font-extrabold text-brand-primary num-tabular">
                      {m.id}
                    </td>
                    <td className="px-3 py-2.5 font-bold text-brand-charcoal whitespace-nowrap">
                      {m.constituency}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`text-[11px] font-bold px-1.5 py-0.5 rounded ${
                          m.category === 'ST'
                            ? 'bg-emerald-50 text-emerald-800'
                            : m.category === 'SC'
                            ? 'bg-indigo-50 text-indigo-800'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {m.category}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-gray-600 whitespace-nowrap">{m.district}</td>
                    <td className="px-3 py-2.5 font-bold text-gray-900 whitespace-nowrap">
                      {m.election.winnerName}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className="text-[11px] font-extrabold px-2 py-0.5 rounded border whitespace-nowrap"
                        style={{ backgroundColor: st.bg, color: st.color, borderColor: st.border }}
                      >
                        {m.election.party}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 font-bold text-gray-900 text-right num-tabular">
                      {m.election.margin.toLocaleString('en-IN')}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {isVacant ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-brand-breaking text-white px-2 py-0.5 rounded-full">
                          <AlertCircle className="w-3 h-3" /> {m.status}
                        </span>
                      ) : isSpecialRole ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold bg-brand-primary-light text-brand-primary px-2 py-0.5 rounded-full">
                          <Star className="w-3 h-3" /> {m.profile.role}
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            isClose
                              ? 'bg-amber-100 text-amber-900'
                              : m.status.includes('By-poll')
                              ? 'bg-blue-100 text-blue-800'
                              : 'text-gray-600'
                          }`}
                        >
                          {!isClose && <ShieldCheck className="w-3 h-3 text-brand-primary" />}
                          {m.status}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
