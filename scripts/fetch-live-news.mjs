import fs from 'node:fs/promises';
import path from 'node:path';
import Parser from 'rss-parser';

/**
 * Vayuora Media — Official Public Press Release Feed Fetcher
 * Pulls strictly from official Government of India public-domain sources (PIB Hindi RSS).
 * Does NOT fetch or republish private news outlets (BBC, AajTak, Jagran, etc.).
 */

const OUT_PATH = path.resolve(process.cwd(), 'src/data/liveFeed.json');
const MAX_ITEMS = 15;

const OFFICIAL_FEEDS = {
  pib_hindi: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=2&Regid=3',
  pib_english: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3',
};

const parser = new Parser({
  timeout: 12000,
  headers: {
    'User-Agent': 'VayuoraMediaOfficialFeed/1.0 (+https://www.vayuora.com)',
  },
});

function stripHtml(raw = '') {
  return String(raw)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchOfficialBucket(key, url, label) {
  try {
    const feed = await parser.parseURL(url);
    const seen = new Set();
    const items = [];
    for (const raw of feed.items || []) {
      const title = stripHtml(raw.title || '');
      const link = String(raw.link || '').trim();
      if (!title || !link || seen.has(title)) continue;
      seen.add(title);
      const snippet = stripHtml(raw.contentSnippet || raw.content || '').slice(0, 220);
      const dt = raw.isoDate || raw.pubDate ? new Date(raw.isoDate || raw.pubDate) : new Date();
      items.push({
        title,
        link,
        source: label,
        pubDate: Number.isNaN(dt.getTime()) ? new Date().toISOString() : dt.toISOString(),
        category: key,
        ...(snippet ? { snippet } : {}),
      });
    }
    items.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
    console.log(`  [OK] ${key}: ${items.slice(0, MAX_ITEMS).length} official releases`);
    return items.slice(0, MAX_ITEMS);
  } catch (err) {
    console.warn(`  [WARN] ${key} unreachable (${err?.message || err}); skipping.`);
    return [];
  }
}

async function main() {
  console.log('Fetching official PIB / Government of India press releases...');
  const pibHi = await fetchOfficialBucket('pib_hindi', OFFICIAL_FEEDS.pib_hindi, 'PIB / भारत सरकार');
  const pibEn = await fetchOfficialBucket('pib_english', OFFICIAL_FEEDS.pib_english, 'PIB / Govt of India');

  const output = {
    updatedAt: new Date().toISOString(),
    totalItems: pibHi.length + pibEn.length,
    publisherNote: 'Strictly official Government of India Press Information Bureau (PIB) public releases only. No third-party private news outlets included.',
    categories: {
      pib_hindi: pibHi,
      pib_english: pibEn,
    },
  };

  await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
  await fs.writeFile(OUT_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(`Saved ${output.totalItems} official releases to src/data/liveFeed.json`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Fatal official feed error:', err);
  process.exit(1);
});
