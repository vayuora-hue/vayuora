import canonicalJson from './constituencies.json';

/**
 * Vayuora Media — UP 403 Vidhan Sabha Election Data Hub
 * Single source of truth: src/data/constituencies.json (includes all 86 parsed
 * .docx biographies from AC 56–95 & AC 108–153 plus existing demo records).
 */

export const PARTIES = [
  { code: 'ALL', label: 'सभी दल', color: '#0D5C34', bg: '#E8F3EC', border: '#A7F3D0' },
  { code: 'BJP', label: 'BJP', fullName: 'भारतीय जनता पार्टी', color: '#C2410C', bg: '#FFF7ED', border: '#FDBA74' },
  { code: 'SP', label: 'SP', fullName: 'समाजवादी पार्टी', color: '#B91C1C', bg: '#FEF2F2', border: '#FCA5A5' },
  { code: 'RLD', label: 'RLD', fullName: 'राष्ट्रीय लोक दल', color: '#15803D', bg: '#F0FDF4', border: '#86EFAC' },
  { code: 'BSP', label: 'BSP', fullName: 'बहुजन समाज पार्टी', color: '#1D4ED8', bg: '#EFF6FF', border: '#93C5FD' },
  { code: 'INC', label: 'INC', fullName: 'भारतीय राष्ट्रीय कांग्रेस', color: '#047857', bg: '#ECFDF5', border: '#6EE7B7' },
  { code: 'AD-S', label: 'AD-S', fullName: 'अपना दल (सोनेलाल)', color: '#7E22CE', bg: '#FAF5FF', border: '#D8B4FE' },
];

export const PARTY_META = PARTIES.reduce((acc, p) => {
  acc[p.code] = p;
  return acc;
}, {});

// Supplemental historical & chart metadata for flagship seeded demo seats
const SUPPLEMENTAL_BY_AC = {
  '175': {
    region: 'मध्य यूपी',
    electionYear: 2022,
    voteShare: 51.9,
    totalVotesPolled: 208376,
    winnerVotes: 108147,
    registeredVoters: '3,64,210',
    turnout: '57.1%',
    assetsDeclared: '₹6.21 करोड़',
    liabilities: '₹95.4 लाख',
    criminalCases: 0,
    highlights: [
      '2022 विधानसभा चुनाव में ब्रजेश पाठक (BJP) ने +39,862 मतों के बड़े अंतर से जीत दर्ज की।',
      'लखनऊ कैंट सीट पर कुल 51.9% वोट शेयर के साथ 1,08,147 मत प्राप्त हुए।',
      'ECI शपथपत्र के अनुसार कुल घोषित संपत्ति ₹6.21 करोड़ और आपराधिक मामले शून्य (0) हैं।',
    ],
    voteDistribution2022: [
      { party: 'BJP', candidate: 'ब्रजेश पाठक', votes: 108147, share: 51.9, color: '#0D5C34' },
      { party: 'SP', candidate: 'सुरेंद्र सिंह गांधी', votes: 68285, share: 31.8, color: '#EA580C' },
      { party: 'INC', candidate: 'दिलप्रीत सिंह', votes: 15420, share: 7.4, color: '#64748B' },
      { party: 'BSP', candidate: 'अनिल कुमार पांडेय', votes: 11240, share: 5.4, color: '#2563EB' },
    ],
    history: [
      { year: 2022, winner: 'ब्रजेश पाठक', party: 'BJP', votes: '1,08,147', margin: '+39,862', share: '51.9%' },
      { year: 2017, winner: 'रीता बहुगुणा जोशी', party: 'BJP', votes: '95,402', margin: '+33,796', share: '50.9%' },
      { year: 2012, winner: 'रीता बहुगुणा जोशी', party: 'INC', votes: '63,052', margin: '+21,753', share: '39.0%' },
    ],
    glance: [
      { label: 'निर्वाचन क्षेत्र क्रमांक', value: 'AC 175 (लखनऊ कैंट)' },
      { label: 'कुल पंजीकृत मतदाता (2022)', value: '3,64,210 (मतदान: 57.1%)' },
      { label: 'शैक्षणिक योग्यता', value: 'स्नातक व एल.एल.बी. (लखनऊ विश्वविद्यालय)' },
      { label: 'जिला / मंडल', value: 'लखनऊ (मध्य यूपी)' },
      { label: 'सीट वर्ग', value: 'सामान्य (General)' },
      { label: 'सक्रिय पोलिंग बूथ', value: '382' },
    ],
  },
  '200': {
    region: 'पश्चिम-मध्य यूपी',
    electionYear: 2022,
    voteShare: 41.2,
    totalVotesPolled: 238610,
    winnerVotes: 98150,
    assetsDeclared: '₹6.42 करोड़',
    liabilities: '₹48.5 लाख',
    criminalCases: 1,
    history: [
      { year: 2022, winner: 'सरिता भदौरिया', party: 'BJP', votes: '98,150', margin: '+3,984', share: '41.2%' },
      { year: 2017, winner: 'सरिता भदौरिया', party: 'BJP', votes: '91,234', margin: '+17,342', share: '40.8%' },
      { year: 2012, winner: 'रघुराज सिंह शाक्य', party: 'SP', votes: '74,874', margin: '+6,264', share: '37.9%' },
    ],
    voteDistribution2022: [
      { party: 'BJP', candidate: 'सरिता भदौरिया', votes: 98150, share: 41.2, color: '#0D5C34' },
      { party: 'SP', candidate: 'सर्वेश कुमार शाक्य', votes: 94166, share: 39.5, color: '#EA580C' },
      { party: 'BSP', candidate: 'कुलदीप गुप्ता', votes: 31240, share: 13.1, color: '#2563EB' },
    ],
  },
  '204': {
    region: 'कानपुर मंडल',
    electionYear: 2022,
    voteShare: 46.7,
    totalVotesPolled: 211020,
    winnerVotes: 98632,
    assetsDeclared: '₹2.18 करोड़',
    liabilities: '₹19.2 लाख',
    criminalCases: 0,
    history: [
      { year: 2022, winner: 'गुड़िया कठेरिया', party: 'BJP', votes: '98,632', margin: '+22,472', share: '46.7%' },
      { year: 2017, winner: 'रमेश चंद्र दिवाकर', party: 'BJP', votes: '83,580', margin: '+31,862', share: '41.4%' },
      { year: 2012, winner: 'मदन सिंह गौतम', party: 'SP', votes: '54,193', margin: '+14,085', share: '31.9%' },
    ],
    voteDistribution2022: [
      { party: 'BJP', candidate: 'गुड़िया कठेरिया', votes: 98632, share: 46.7, color: '#0D5C34' },
      { party: 'SP', candidate: 'जितेंद्र कुमार दोहरे', votes: 76160, share: 36.1, color: '#EA580C' },
      { party: 'BSP', candidate: 'रवि शास्त्री दोहरे', votes: 25890, share: 12.3, color: '#2563EB' },
    ],
  },
  '205': {
    region: 'कानपुर मंडल',
    electionYear: 2022,
    voteShare: 46.9,
    totalVotesPolled: 195720,
    winnerVotes: 91783,
    assetsDeclared: '₹1.94 करोड़',
    liabilities: '₹14.6 लाख',
    criminalCases: 0,
    history: [
      { year: 2022, winner: 'पूनम संखवार', party: 'BJP', votes: '91,783', margin: '+21,512', share: '46.9%' },
      { year: 2017, winner: 'निर्मला संखवार', party: 'BJP', votes: '88,390', margin: '+33,394', share: '46.6%' },
      { year: 2012, winner: 'शिव कुमार बेरिया', party: 'SP', votes: '67,308', margin: '+16,831', share: '39.5%' },
    ],
    voteDistribution2022: [
      { party: 'BJP', candidate: 'पूनम संखवार', votes: 91783, share: 46.9, color: '#0D5C34' },
      { party: 'SP', candidate: 'कमलेश चंद्र दिवाकर', votes: 70271, share: 35.9, color: '#EA580C' },
      { party: 'BSP', candidate: 'सीमा संखवार', votes: 23815, share: 12.2, color: '#2563EB' },
    ],
  },
  '322': {
    region: 'पूर्वांचल',
    electionYear: 2022,
    voteShare: 66.2,
    totalVotesPolled: 249890,
    winnerVotes: 165499,
    assetsDeclared: '₹1.54 करोड़',
    liabilities: '₹0',
    criminalCases: 0,
    history: [
      { year: 2022, winner: 'योगी आदित्यनाथ', party: 'BJP', votes: '1,65,499', margin: '+1,03,390', share: '66.2%' },
      { year: 2017, winner: 'राधा मोहन दास अग्रवाल', party: 'BJP', votes: '1,22,221', margin: '+60,730', share: '55.9%' },
      { year: 2012, winner: 'राधा मोहन दास अग्रवाल', party: 'BJP', votes: '81,148', margin: '+47,454', share: '49.2%' },
    ],
    voteDistribution2022: [
      { party: 'BJP', candidate: 'योगी आदित्यनाथ', votes: 165499, share: 66.2, color: '#0D5C34' },
      { party: 'SP', candidate: 'शुभावती शुक्ला', votes: 62109, share: 24.9, color: '#EA580C' },
      { party: 'BSP', candidate: 'ख्वाजा शमसुद्दीन', votes: 8023, share: 3.2, color: '#2563EB' },
    ],
  },
};

function shortAssetValue(raw = '') {
  if (!raw) return 'सत्यापन लंबित';
  const crMatch = raw.match(/₹[\d,.]+\s*(?:करोड़|लाख)/);
  if (crMatch) return crMatch[0];
  return raw.split('(')[0].split('|')[0].trim().slice(0, 28);
}

function shortCriminalCount(raw = '') {
  if (!raw || /सत्यापन लंबित/i.test(raw)) return 'लंबित';
  if (/शून्य|\b0\b|कोई.*नहीं|nil/i.test(raw)) return '0 लंबित';
  const num = raw.match(/\b(\d+)\s*(?:लंबित|आपराधिक|मामले|मामला)/i);
  if (num) return `${num[1]} लंबित`;
  return raw.slice(0, 20);
}

export const CONSTITUENCIES = canonicalJson.map((rec) => {
  const acCode = String(rec.ac_code || rec.ac_number);
  const supp = SUPPLEMENTAL_BY_AC[acCode] || {};
  const voteDist =
    Array.isArray(rec.vote_distribution) && rec.vote_distribution.length > 0
      ? rec.vote_distribution
      : supp.voteDistribution2022 || [];

  const winnerShare = voteDist[0]?.share ?? supp.voteShare ?? null;
  const totalVotesFromDist = voteDist.reduce((acc, v) => acc + (Number(v.votes) || 0), 0);

  const glance =
    Array.isArray(rec.details) && rec.details.length > 0
      ? rec.details
      : supp.glance || [
          { label: 'विधानसभा क्रमांक', value: `AC ${acCode}` },
          { label: 'जिला', value: rec.district || 'उत्तर प्रदेश' },
          { label: 'दल', value: rec.party || '—' },
          { label: 'सीट वर्ग', value: rec.is_sc ? 'SC (अनुसूचित जाति आरक्षित)' : 'सामान्य (General)' },
          { label: 'स्थिति', value: rec.term_status === 'vacant' ? 'रिक्त (Vacant)' : 'सिटिंग विधायक' },
        ];

  const isVerified = /सत्यापित/.test(rec.verification_status || '');

  return {
    acNumber: Number(rec.ac_number || acCode),
    acCode,
    slug: rec.slug || `ac-${acCode}`,
    constituencyName: rec.constituency_name || `AC ${acCode}`,
    englishName: rec.english_name || `AC ${acCode}`,
    district: rec.district || 'उत्तर प्रदेश',
    region: supp.region || 'उत्तर प्रदेश',
    isSc: Boolean(rec.is_sc),
    mlaName: rec.mla_name || 'उपलब्ध नहीं',
    party: rec.party || 'BJP',
    termStatus: rec.term_status || 'sitting', // sitting | vacant | bye_poll_pending
    education: rec.education || '',
    margin: rec.margin || '—',
    voteShare: winnerShare,
    totalVotesPolled: supp.totalVotesPolled || (totalVotesFromDist > 0 ? totalVotesFromDist : null),
    winnerVotes: supp.winnerVotes || voteDist[0]?.votes || null,
    assetsDeclared: supp.assetsDeclared || shortAssetValue(rec.assets_raw),
    assetsRaw: rec.assets_raw || 'सत्यापन लंबित',
    liabilities: supp.liabilities || shortAssetValue(rec.liabilities_raw),
    liabilitiesRaw: rec.liabilities_raw || 'सत्यापन लंबित',
    criminalCases: supp.criminalCases ?? (shortCriminalCount(rec.criminal_cases_raw).startsWith('0') ? 0 : null),
    criminalCasesLabel: shortCriminalCount(rec.criminal_cases_raw),
    criminalCasesRaw: rec.criminal_cases_raw || 'सत्यापन लंबित',
    headline: rec.headline || `AC ${acCode} ${rec.constituency_name}: ${rec.mla_name} का चुनावी प्रोफ़ाइल`,
    summary: rec.summary || '',
    bodyIntro: rec.body_intro || '',
    highlights: supp.highlights || [],
    glance,
    resultsBullets: Array.isArray(rec.results_bullets) ? rec.results_bullets : [],
    assetBullets: Array.isArray(rec.asset_bullets) ? rec.asset_bullets : [],
    voteDistribution2022: voteDist,
    history: supp.history || [],
    electionYear: supp.electionYear || (/2024/.test(rec.headline || '') ? 2024 : 2022),
    verificationStatus: rec.verification_status || 'सत्यापन प्रगति पर',
    verificationLevel: isVerified ? 'verified' : 'pending',
    factCheckNote: rec.fact_check_note || 'आधिकारिक भारत निर्वाचन आयोग (ECI) डेटा पर आधारित।',
    sourceFile: rec.source_file || '',
    updatedAt: rec.updated_at || '2026-12-30',
  };
});

// Featured quick-cards for homepage district widget
export const HOMEPAGE_AC_HIGHLIGHTS = ['175', '110', '322'];
