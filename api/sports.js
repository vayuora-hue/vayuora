/**
 * Vercel Serverless Function: /api/sports
 * Uses CricAPI when CRICKET_API_KEY env var is configured on Vercel.
 * Otherwise serves Vayuora Media's verified 1 Jan 2027 sports bulletin (no fabricated live scores).
 */

const BULLETIN_FALLBACK = [
  {
    id: 'throwball-double-gold-2027',
    series: 'थ्रोबॉल चैंपियनशिप • 1 जनवरी 2027',
    isLive: false,
    badgeLabel: 'परिणाम',
    teamA: { code: 'IND-M', name: 'भारत (पुरुष)', score: 'गोल्ड मेडल', overs: '' },
    teamB: { code: 'BAN', name: 'बांग्लादेश', score: 'उपविजेता', overs: '' },
    crr: '',
    status: 'डबल गोल्ड: महिला टीम ने श्रीलंका को हराकर खिताब जीता',
  },
  {
    id: 'vaibhav-suryavanshi-icc-t20',
    series: 'ICC T20 रैंकिंग अपडेट • 1 जनवरी 2027',
    isLive: false,
    badgeLabel: 'रैंकिंग',
    teamA: { code: 'IND', name: 'वैभव सूर्यवंशी (15 वर्ष)', score: 'टॉप-14', overs: '' },
    teamB: { code: 'SL', name: 'श्रीलंका सीरीज', score: '+27 स्थान', overs: '' },
    crr: '',
    status: 'शानदार प्रदर्शन के बाद ICC T20 रैंकिंग में 27 स्थान की छलांग',
  },
  {
    id: 'bgt-bumrah-update-2027',
    series: 'बॉर्डर-गावस्कर ट्रॉफी • टीम इंडिया अपडेट',
    isLive: false,
    badgeLabel: 'अपडेट',
    teamA: { code: 'IND', name: 'जसप्रीत बुमराह', score: 'पहले 3 टेस्ट', overs: '' },
    teamB: { code: 'AUS', name: 'ऑस्ट्रेलिया दौरा', score: 'फिटनेस फ़ोकस', overs: '' },
    crr: '',
    status: 'टीम प्रबंधन को शुरुआती तीन टेस्ट मैचों में खेलने की उम्मीद',
  },
  {
    id: 'anahat-singh-squash-2027',
    series: 'वर्ल्ड जूनियर स्क्वैश • ऐतिहासिक उपलब्धि',
    isLive: false,
    badgeLabel: 'खिताब',
    teamA: { code: 'IND', name: 'अनाहत सिंह', score: 'विजेता', overs: '' },
    teamB: { code: 'WLD', name: 'वर्ल्ड जूनियर 2026', score: 'इतिहास रचा', overs: '' },
    crr: '',
    status: 'भारतीय स्क्वैश खिलाड़ी ने वर्ल्ड जूनियर खिताब जीतकर इतिहास रचा',
  },
];

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
  const nowIst =
    new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Kolkata',
    }) + ' IST';

  const apiKey = process.env.CRICKET_API_KEY;
  if (apiKey) {
    try {
      const apiRes = await fetch(
        `https://api.cricapi.com/v1/currentMatches?apikey=${encodeURIComponent(apiKey)}&offset=0`,
        { signal: AbortSignal.timeout(6000) }
      );
      if (apiRes.ok) {
        const json = await apiRes.json();
        if (json?.status === 'success' && Array.isArray(json.data) && json.data.length > 0) {
          const matches = json.data.slice(0, 5).map((m) => {
            const teams = m.teamInfo || [];
            const scores = m.score || [];
            const tA = teams[0]?.shortname || m.teams?.[0]?.slice(0, 3).toUpperCase() || 'TMA';
            const tB = teams[1]?.shortname || m.teams?.[1]?.slice(0, 3).toUpperCase() || 'TMB';
            const sA = scores[0] ? `${scores[0].r}/${scores[0].w}` : '—';
            const oA = scores[0] ? String(scores[0].o ?? '') : '';
            const sB = scores[1] ? `${scores[1].r}/${scores[1].w}` : '—';
            const oB = scores[1] ? String(scores[1].o ?? '') : '';
            const isMatchLive = Boolean(m.matchStarted && !m.matchEnded);
            return {
              id: m.id,
              series: m.name || 'लाइव क्रिकेट',
              isLive: isMatchLive,
              badgeLabel: isMatchLive ? 'LIVE' : 'परिणाम',
              teamA: { code: tA, name: m.teams?.[0] || tA, score: sA, overs: oA },
              teamB: { code: tB, name: m.teams?.[1] || tB, score: sB, overs: oB },
              crr: '',
              status: m.status || 'मैच अपडेट उपलब्ध',
            };
          });
          return res.status(200).json({
            isLiveFeed: true,
            source: 'CricAPI Live Feed',
            matches,
            updatedAt: nowIst,
          });
        }
      }
    } catch {
      // fall through gracefully to verified bulletin
    }
  }

  return res.status(200).json({
    isLiveFeed: false,
    source: 'Vayuora Sports Bulletin (1 जनवरी 2027)',
    matches: BULLETIN_FALLBACK,
    updatedAt: nowIst,
  });
}
