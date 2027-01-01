/**
 * Shared indexable URL helper for Vayuora Media (Vite + React Router + Vercel).
 * Used by:
 *   - api/sitemap.js         (serves /sitemap.xml)
 *   - api/robots.js          (serves /robots.txt)
 *   - api/route-guard.js     (returns real HTTP 404 for missing dynamic routes)
 *   - scripts/verify-sitemap.mjs (verifies candidate URLs & builds sitemapManifest.json)
 *
 * Pure Node ESM — zero React/DOM dependencies.
 */
import fs from 'node:fs';
import path from 'node:path';

export const SITE_URL = 'https://www.vayuora.com';

export const NON_INDEXABLE_PREFIXES = ['/api/', '/admin', '/404'];
export const NON_INDEXABLE_PATHS = new Set([
  '/admin',
  '/admin/login',
  '/admin/mla-import',
  '/404',
  '/not-found',
]);

// Canonical static/hub routes that should appear in the sitemap.
// All Railway, Flights, and Sports routes are preserved and indexable.
export const STATIC_INDEXABLE_ROUTES = [
  { path: '/', type: 'home', changefreq: 'hourly', priority: '1.0' },
  { path: '/national', type: 'category', changefreq: 'hourly', priority: '0.9' },
  { path: '/international', type: 'category', changefreq: 'hourly', priority: '0.9' },
  { path: '/politics', type: 'category', changefreq: 'hourly', priority: '0.8' },
  { path: '/crime', type: 'category', changefreq: 'hourly', priority: '0.8' },
  { path: '/sports', type: 'category', changefreq: 'hourly', priority: '0.9' },
  { path: '/entertainment', type: 'category', changefreq: 'daily', priority: '0.7' },
  { path: '/social', type: 'category', changefreq: 'daily', priority: '0.7' },
  { path: '/elections', type: 'hub', changefreq: 'daily', priority: '0.9' },
  { path: '/markets', type: 'hub', changefreq: 'hourly', priority: '0.8' },
  { path: '/states', type: 'hub', changefreq: 'daily', priority: '0.8' },
  { path: '/rashifal/2027', type: 'hub', changefreq: 'weekly', priority: '0.7' },
  { path: '/panchang', type: 'hub', changefreq: 'daily', priority: '0.7' },
  { path: '/railway', type: 'utility', changefreq: 'daily', priority: '0.8' },
  { path: '/railways', type: 'utility', changefreq: 'daily', priority: '0.7' },
  { path: '/flights', type: 'utility', changefreq: 'daily', priority: '0.8' },
  { path: '/top-100', type: 'roundup', changefreq: 'daily', priority: '0.8' },
  { path: '/about', type: 'legal', changefreq: 'monthly', priority: '0.5' },
  { path: '/editorial-policy', type: 'legal', changefreq: 'monthly', priority: '0.5' },
  { path: '/privacy-policy', type: 'legal', changefreq: 'monthly', priority: '0.4' },
];

// Alias routes that legitimately render content in App.jsx (kept out of sitemap to avoid duplicates)
export const KNOWN_ARTICLE_ALIAS_SLUGS = new Set([
  '100-top-news-stories-ranchi-jharkhand-india-world-jan-1-2027',
]);

export function isProductionDeployment(env = process.env) {
  if (env.VERCEL_ENV) return env.VERCEL_ENV === 'production';
  if (env.SITE_ENV) return env.SITE_ENV === 'production';
  return env.NODE_ENV === 'production' && !env.VERCEL_URL?.includes('vercel.app');
}

export function normalizeCanonicalPath(rawPath = '/') {
  let p = String(rawPath || '/').trim();
  if (!p.startsWith('/')) p = `/${p}`;
  p = p.split('#')[0].split('?')[0];
  p = p.replace(/\/{2,}/g, '/');
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  return p || '/';
}

export function isIndexablePath(rawPath) {
  const s = String(rawPath || '').trim();
  if (!s || s.includes('?') || s.includes('#')) return false;
  if (/^https?:\/\//i.test(s) && !s.startsWith(SITE_URL)) return false;

  const p = normalizeCanonicalPath(s.replace(SITE_URL, ''));
  if (NON_INDEXABLE_PATHS.has(p)) return false;
  if (NON_INDEXABLE_PREFIXES.some((prefix) => p.startsWith(prefix))) return false;
  if (/draft|preview|staging|tmp|localhost/i.test(p)) return false;
  if (/\.docx?$/i.test(p)) return false;
  return true;
}

function readJsonSafe(filePath, fallback = []) {
  try {
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

function isPublishedRecord(record) {
  if (!record || typeof record !== 'object') return false;
  if (record.draft === true || record.isDraft === true) return false;
  if (record.noindex === true || record.isPreview === true) return false;
  const st = String(record.status || '').toLowerCase();
  if (st === 'draft' || st === 'archived' || st === 'hidden' || st === 'deleted' || st === 'preview') {
    return false;
  }
  return true;
}

/**
 * Parses published inline articles from src/data/articles.js plus crimeStories.json & worldStories.json.
 * Returns normalized article descriptors without requiring Vite JSON import attributes.
 */
export function loadPublishedArticles(rootDir = process.cwd()) {
  const results = [];
  const seenSlugs = new Set();

  // 1) Inline articles in src/data/articles.js (split top-level object chunks by `id:`)
  const articlesJsPath = path.join(rootDir, 'src/data/articles.js');
  try {
    const src = fs.readFileSync(articlesJsPath, 'utf8');
    // Extract only the ARTICLES array segment (before BREAKING_TICKER/TRENDING exports if needed)
    const startIdx = src.indexOf('export const ARTICLES = [');
    const arrayText = startIdx >= 0 ? src.slice(startIdx) : src;
    const endMarker = arrayText.indexOf('\n];');
    const inlineSection = endMarker >= 0 ? arrayText.slice(0, endMarker) : arrayText;

    const blocks = inlineSection.split(/\n  \{\s*\n\s*id:/);
    for (let i = 1; i < blocks.length; i++) {
      const b = blocks[i];
      const slugMatch = b.match(/\bslug:\s*['"]([^'"]+)['"]/);
      if (!slugMatch) continue;
      const slug = slugMatch[1].trim();
      const titleMatch = b.match(/\btitle:\s*['"]([^'"]+)['"]/);
      const canonMatch = b.match(/\bcanonicalPath:\s*['"]([^'"]+)['"]/);
      const isDraft = /\b(?:draft|isDraft|noindex|isPreview):\s*true\b/.test(b);
      const draftStatus = /\bstatus:\s*['"](?:draft|archived|hidden|deleted|preview)['"]/i.test(b);
      if (isDraft || draftStatus || seenSlugs.has(slug)) continue;

      seenSlugs.add(slug);
      results.push({
        slug,
        title: titleMatch ? titleMatch[1].trim() : slug,
        canonicalPath: canonMatch ? normalizeCanonicalPath(canonMatch[1]) : `/article/${slug}`,
        source: 'articles.js',
      });
    }
  } catch {
    // Gracefully continue with JSON sources
  }

  // 2) JSON story collections (Crime + World)
  for (const rel of ['src/data/crimeStories.json', 'src/data/worldStories.json']) {
    const items = readJsonSafe(path.join(rootDir, rel), []);
    if (!Array.isArray(items)) continue;
    for (const item of items) {
      if (!isPublishedRecord(item)) continue;
      const slug = String(item.slug || '').trim();
      const title = String(item.title || '').trim();
      if (!slug || !title || seenSlugs.has(slug)) continue;
      seenSlugs.add(slug);
      results.push({
        slug,
        title,
        canonicalPath: item.canonicalPath
          ? normalizeCanonicalPath(item.canonicalPath)
          : `/article/${slug}`,
        lastmod: item.updatedAt || item.publishedIso || null,
        source: rel,
      });
    }
  }

  return results;
}

export function loadPublishedConstituencies(rootDir = process.cwd()) {
  const items = readJsonSafe(path.join(rootDir, 'src/data/constituencies.json'), []);
  if (!Array.isArray(items)) return [];

  const seen = new Set();
  const out = [];
  for (const c of items) {
    if (!isPublishedRecord(c)) continue;
    const slug = String(c.slug || '').trim().toLowerCase();
    const acCode = String(c.ac_code ?? c.acCode ?? c.ac_number ?? '').trim();
    const name = String(c.constituency_name || c.constituencyName || '').trim();
    if (!slug || !acCode || !name || seen.has(slug)) continue;
    seen.add(slug);
    out.push({
      slug,
      acCode,
      name,
      updatedAt: c.updated_at || null,
    });
  }
  return out;
}

export function getValidArticleSlugs(rootDir = process.cwd()) {
  const slugs = new Set(KNOWN_ARTICLE_ALIAS_SLUGS);
  for (const a of loadPublishedArticles(rootDir)) {
    slugs.add(a.slug);
  }
  return slugs;
}

export function getValidConstituencyKeys(rootDir = process.cwd()) {
  const keys = new Set();
  for (const c of loadPublishedConstituencies(rootDir)) {
    keys.add(c.slug.toLowerCase());
    keys.add(String(c.acCode));
  }
  return keys;
}

export function getCandidateIndexableUrls({ siteUrl = SITE_URL, rootDir = process.cwd() } = {}) {
  const cleanSite = String(siteUrl || SITE_URL).replace(/\/+$/, '');
  const seen = new Set();
  const entries = [];

  const add = ({ path: rawPath, type, changefreq = 'weekly', priority = '0.7', lastmod = null, title = '' }) => {
    const p = normalizeCanonicalPath(rawPath);
    if (!isIndexablePath(p) || seen.has(p)) return;
    seen.add(p);
    const entry = {
      path: p,
      url: `${cleanSite}${p}`,
      type,
      changefreq,
      priority,
    };
    if (lastmod && /^\d{4}-\d{2}-\d{2}/.test(String(lastmod))) {
      entry.lastmod = String(lastmod).slice(0, 10);
    }
    if (title) entry.title = title;
    entries.push(entry);
  };

  for (const r of STATIC_INDEXABLE_ROUTES) {
    add(r);
  }

  for (const article of loadPublishedArticles(rootDir)) {
    add({
      path: article.canonicalPath,
      type: 'article',
      changefreq: 'weekly',
      priority: '0.8',
      lastmod: article.lastmod || null,
      title: article.title,
    });
  }

  for (const c of loadPublishedConstituencies(rootDir)) {
    add({
      path: `/elections/${c.slug}`,
      type: 'mla-profile',
      changefreq: 'monthly',
      priority: '0.7',
      lastmod: c.updatedAt && /^\d{4}-\d{2}-\d{2}/.test(c.updatedAt) ? c.updatedAt : null,
      title: `AC ${c.acCode} ${c.name}`,
    });
  }

  return entries;
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildSitemapXml(entries = []) {
  const urlNodes = entries
    .filter((e) => e && e.url && isIndexablePath(e.path || e.url))
    .map((e) => {
      const parts = [`    <loc>${escapeXml(e.url)}</loc>`];
      if (e.lastmod) parts.push(`    <lastmod>${escapeXml(e.lastmod)}</lastmod>`);
      if (e.changefreq) parts.push(`    <changefreq>${escapeXml(e.changefreq)}</changefreq>`);
      if (e.priority) parts.push(`    <priority>${escapeXml(e.priority)}</priority>`);
      return `  <url>\n${parts.join('\n')}\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlNodes}\n</urlset>\n`;
}

export function buildRobotsTxt({ isProd, siteUrl = SITE_URL }) {
  const cleanSite = String(siteUrl || SITE_URL).replace(/\/+$/, '');
  if (!isProd) {
    return `# Non-production / preview deployment — indexing disabled\nUser-agent: *\nDisallow: /\n`;
  }
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /admin',
    'Disallow: /admin/',
    '',
    `Sitemap: ${cleanSite}/sitemap.xml`,
    '',
  ].join('\n');
}
