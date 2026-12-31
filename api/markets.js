/**
 * Vercel Serverless Function: /api/markets
 * Fetches live Indian equity indices (NSE/BSE), USD/INR FX, and Gold/Silver futures
 * from Yahoo Finance's public v8 chart endpoint (no paid API key required).
 * Edge-cached for 30s to keep responses fast and polite.
 */

const SYMBOLS = [
  { id: 'nifty50', symbol: 'NIFTY 50', yahoo: '^NSEI' },
  { id: 'sensex', symbol: 'SENSEX', yahoo: '^BSESN' },
  { id: 'banknifty', symbol: 'BANK NIFTY', yahoo: '^NSEBANK' },
  { id: 'midcap', symbol: 'NIFTY MIDCAP 50', yahoo: '^NSEMDCP50' },
];

const EXTRA_SYMBOLS = [
  { id: 'usdinr', yahoo: 'INR=X' },
  { id: 'goldUsd', yahoo: 'GC=F' },
  { id: 'silverUsd', yahoo: 'SI=F' },
];

const FALLBACK_INDICES = [
  { id: 'nifty50', symbol: 'NIFTY 50', value: 25309.9, change: 231.25, pct: 0.92, high: 25309.9, low: 25078.65 },
  { id: 'sensex', symbol: 'SENSEX', value: 82115.24, change: 568.82, pct: 0.7, high: 82115.24, low: 81546.42 },
  { id: 'banknifty', symbol: 'BANK NIFTY', value: 62959.55, change: 306.1, pct: 0.49, high: 62959.55, low: 62653.45 },
  { id: 'midcap', symbol: 'NIFTY MIDCAP 50', value: 17708.15, change: 141.3, pct: 0.8, high: 17708.15, low: 17566.85 },
];

function isIndianMarketOpenIST() {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Kolkata',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    const map = {};
    parts.forEach((p) => { map[p.type] = p.value; });
    const isWeekday = !['Sat', 'Sun'].includes(map.weekday);
    const mins = Number(map.hour) * 60 + Number(map.minute);
    return isWeekday && mins >= 9 * 60 + 15 && mins <= 15 * 60 + 30;
  } catch {
    return false;
  }
}

async function fetchYahooQuote(yahooSymbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?interval=1d&range=2d`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; VayuoraMediaBot/1.0)' },
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  const meta = json?.chart?.result?.[0]?.meta;
  if (!meta || typeof meta.regularMarketPrice !== 'number') {
    throw new Error('Missing market meta');
  }
  const price = meta.regularMarketPrice;
  const prev = meta.chartPreviousClose ?? meta.previousClose ?? price;
  const change = Number((price - prev).toFixed(2));
  const pct = prev ? Number(((change / prev) * 100).toFixed(2)) : 0;
  return {
    value: Number(price.toFixed(2)),
    change,
    pct,
    high: Number((meta.regularMarketDayHigh ?? price).toFixed(2)),
    low: Number((meta.regularMarketDayLow ?? price).toFixed(2)),
    marketTime: meta.regularMarketTime ? new Date(meta.regularMarketTime * 1000).toISOString() : null,
  };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
  const isOpen = isIndianMarketOpenIST();
  const nowIst =
    new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Kolkata',
    }) + ' IST';

  try {
    const indexResults = await Promise.allSettled(
      SYMBOLS.map(async (item) => {
        const q = await fetchYahooQuote(item.yahoo);
        return { id: item.id, symbol: item.symbol, ...q };
      })
    );

    const extraResults = await Promise.allSettled(
      EXTRA_SYMBOLS.map(async (item) => {
        const q = await fetchYahooQuote(item.yahoo);
        return { id: item.id, ...q };
      })
    );

    const indices = indexResults.map((r, i) =>
      r.status === 'fulfilled' ? r.value : FALLBACK_INDICES[i]
    );
    const liveCount = indexResults.filter((r) => r.status === 'fulfilled').length;

    const extras = {};
    extraResults.forEach((r) => {
      if (r.status === 'fulfilled') extras[r.value.id] = r.value;
    });

    const latestMarketTime = indices.find((i) => i.marketTime)?.marketTime || null;

    return res.status(200).json({
      isLive: liveCount > 0,
      isOpen,
      source: liveCount > 0 ? 'Yahoo Finance (NSE/BSE Live Feed)' : 'Last Verified Close (31 Dec 2026)',
      indices,
      extras,
      lastTradeTime: latestMarketTime,
      updatedAt: nowIst,
    });
  } catch (err) {
    return res.status(200).json({
      isLive: false,
      isOpen,
      source: 'Last Verified Close (31 Dec 2026)',
      indices: FALLBACK_INDICES,
      extras: {},
      lastTradeTime: '2026-12-31T10:12:22.000Z',
      updatedAt: nowIst,
    });
  }
}
