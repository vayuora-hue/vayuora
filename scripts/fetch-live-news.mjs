import fs from 'node:fs/promises';
import path from 'node:path';
import Parser from 'rss-parser';

/**
 * Vayuora Media — Zero-Cost Automated Live News Feed Fetcher
 * Pulls latest Hindi/India headlines from public Google News RSS feeds.
 * Strictly stores headline + short snippet + original publisher source credit + outbound link
 * (never scrapes full article bodies — copyright & AdSense safe).
 */

const OUT_PATH = path.resolve(process.cwd(), 'src/data/liveFeed.json');
const MAX_PER_BUCKET = 15;

const gNewsUrl = (q) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=hi&gl=IN&ceid=IN:hi`;

const FEEDS = {
  national: 'https://news.google.com/rss?hl=hi&gl=IN&ceid=IN:hi',
  politics: gNewsUrl('भारत राजनीति संसद कैबिनेट'),
  sports: 'https://news.google.com/rss/headlines/section/topic/SPORTS?hl=hi&gl=IN&ceid=IN:hi',
  entertainment: 'https://news.google.com/rss/headlines/section/topic/ENTERTAINMENT?hl=hi&gl=IN&ceid=IN:hi',
  international: 'https://news.google.com/rss/headlines/section/topic/WORLD?hl=hi&gl=IN&ceid=IN:hi',
  business: 'https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=hi&gl=IN&ceid=IN:hi',
  jharkhand: gNewsUrl('झारखंड OR रांची OR जमशेदपुर OR धनबाद'),
  'uttar-pradesh': gNewsUrl('उत्तर प्रदेश OR लखनऊ OR वाराणसी OR आगरा'),
  bihar: gNewsUrl('बिहार OR पटना समाचार'),
  delhi: gNewsUrl('दिल्ली समाचार'),
  maharashtra: gNewsUrl('महाराष्ट्र OR मुंबई समाचार'),
};

const parser = new Parser({
  timeout: 12000,
  headers: {
    'User-Agent': 'VayuoraMediaRSSBot/1.0 (+https://www.vayuora.com)',
  },
});

function stripHtml(raw = '') {
  return String(raw)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanTitleAndSource(rawTitle = '', fallbackSource = '') {
  let title = stripHtml(rawTitle);
  let source = stripHtml(fallbackSource);

  // Google News appends " - Publisher Name" at the end of RSS titles
  const dashIdx = title.lastIndexOf(' - ');
  if (dashIdx > 10) {
    const trailing = title.slice(dashIdx + 3).trim();
    if (!source && trailing.length > 0 && trailing.length <= 45) {
      source = trailing;
    }
    if (trailing && source && trailing.toLowerCase() === source.toLowerCase()) {
      title = title.slice(0, dashIdx).trim();
    } else if (trailing.length <= 40) {
      title = title.slice(0, dashIdx).trim();
    }
  }

  return {
    title,
    source: source || 'News Wire',
  };
}

function extractSourceName(item) {
  if (item?.source && typeof item.source === 'object') {
    return item.source._ || item.source.$?.url || '';
  }
  if (typeof item?.source === 'string') return item.source;
  return item?.creator || '';
}

function normalizeKey(str = '') {
  return str
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '')
    .slice(0, 80);
}

async function loadExisting() {
  try {
    const text = await fs.readFile(OUT_PATH, 'utf8');
    return JSON.parse(text);
  } catch {
    return { updatedAt: null, categories: {} };
  }
}

async function fetchBucket(category, url, previousItems = []) {
  try {
    const feed = await parser.parseURL(url);
    const seenTitle = new Set();
    const seenLink = new Set();
    const items = [];

    for (const raw of feed.items || []) {
      const link = String(raw.link || '').trim();
      const { title, source } = cleanTitleAndSource(raw.title || '', extractSourceName(raw));
      if (!title || !link) continue;

      const tKey = normalizeKey(title);
      if (seenTitle.has(tKey) || seenLink.has(link)) continue;
      seenTitle.add(tKey);
      seenLink.add(link);

      const snippetRaw = stripHtml(raw.contentSnippet || raw.content || '');
      const snippet =
        snippetRaw && snippetRaw !== title
          ? snippetRaw.replace(new RegExp(`${source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), '').trim().slice(0, 180)
          : '';

      const pubDateObj = raw.isoDate || raw.pubDate ? new Date(raw.isoDate || raw.pubDate) : new Date();
      const pubDate = Number.isNaN(pubDateObj.getTime()) ? new Date().toISOString() : pubDateObj.toISOString();

      items.push({
        title,
        link,
        source,
        pubDate,
        category,
        ...(snippet ? { snippet } : {}),
      });
    }

    items.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));
    const sliced = items.slice(0, MAX_PER_BUCKET);
    console.log(`  [OK] ${category}: ${sliced.length} items`);
    return sliced.length > 0 ? sliced : previousItems;
  } catch (err) {
    console.warn(`  [WARN] ${category} failed (${err?.message || err}); keeping ${previousItems.length} cached items.`);
    return previousItems;
  }
}

async function main() {
  console.log('Fetching live Hindi/India Google News RSS feeds...');
  const existing = await loadExisting();
  const prevCats = existing.categories || {};
  const nextCategories = {};

  let totalItems = 0;
  for (const [category, url] of Object.entries(FEEDS)) {
    const items = await fetchBucket(category, url, prevCats[category] || []);
    nextCategories[category] = items;
    totalItems += items.length;
  }

  const output = {
    updatedAt: new Date().toISOString(),
    totalItems,
    publisherNote:
      'Headlines, short snippets, and direct outbound attribution links from public RSS feeds. Full articles reside on original publishers.',
    categories: nextCategories,
  };

  await fs.mkdir(path.dirname(OUT_PATH), { recursive: true });
  await fs.writeFile(OUT_PATH, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(`Saved ${totalItems} headlines across ${Object.keys(nextCategories).length} feeds to src/data/liveFeed.json`);
}

main().catch((err) => {
  console.error('Fatal feed fetch error:', err);
  process.exit(1);
});
