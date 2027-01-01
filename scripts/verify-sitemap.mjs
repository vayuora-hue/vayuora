#!/usr/bin/env node
/**
 * Sitemap URL Verifier & Manifest Builder for Vayuora Media
 *
 * Features:
 *   - Checks all candidate canonical URLs from src/utils/indexableUrls.js
 *   - Bounded concurrency worker pool (default: 6)
 *   - Skips & logs HTTP 404/410 and soft-404s -> reports/skipped-not-found.json
 *   - Quarantines HTTP 401/403 -> reports/skipped-forbidden.json
 *   - Detects soft-404s (noindex meta, 404 title/body markers, empty HTML, redirect to /)
 *   - Writes clean verified manifest -> src/data/sitemapManifest.json
 *
 * Usage:
 *   node scripts/verify-sitemap.mjs
 *   node scripts/verify-sitemap.mjs --base-url https://www.vayuora.com --concurrency 6
 *   node scripts/verify-sitemap.mjs --offline   (data-level validation only, no network)
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  SITE_URL,
  getCandidateIndexableUrls,
  getValidArticleSlugs,
  getValidConstituencyKeys,
  isIndexablePath,
  normalizeCanonicalPath,
} from '../src/utils/indexableUrls.js';

function parseArgs(argv) {
  const args = {
    baseUrl: SITE_URL,
    concurrency: 6,
    timeoutMs: 10000,
    offline: false,
    outManifest: 'src/data/sitemapManifest.json',
    outForbidden: 'reports/skipped-forbidden.json',
    outNotFound: 'reports/skipped-not-found.json',
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--offline') args.offline = true;
    else if (a === '--base-url' && argv[i + 1]) args.baseUrl = argv[++i].replace(/\/+$/, '');
    else if (a === '--concurrency' && argv[i + 1]) args.concurrency = Math.max(1, Math.min(20, Number(argv[++i]) || 6));
    else if (a === '--timeout' && argv[i + 1]) args.timeoutMs = Math.max(1000, Number(argv[++i]) || 10000);
    else if (a === '--out-manifest' && argv[i + 1]) args.outManifest = argv[++i];
    else if (a === '--out-forbidden' && argv[i + 1]) args.outForbidden = argv[++i];
    else if (a === '--out-notfound' && argv[i + 1]) args.outNotFound = argv[++i];
  }
  return args;
}

const SOFT_404_PATTERNS = [
  /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i,
  /<title[^>]*>[^<]*(?:404|not found|पृष्ठ नहीं मिला|पेज नहीं मिला)[^<]*<\/title>/i,
  /HTTP\s*404/i,
  /पृष्ठ नहीं मिला\s*\(Page Not Found\)/i,
  /यह लेख उपलब्ध नहीं है/i,
  /यह विधानसभा प्रोफ़ाइल उपलब्ध नहीं है/i,
];

function detectSoft404(html, requestedPath, finalUrl, baseUrl) {
  const trimmed = String(html || '').trim();
  if (trimmed.length < 100) {
    return { soft404: true, reason: 'empty_or_tiny_body' };
  }
  // Redirected from a specific deep route straight back to homepage
  if (requestedPath !== '/' && finalUrl) {
    try {
      const target = new URL(finalUrl);
      const base = new URL(baseUrl);
      if (target.origin === base.origin && normalizeCanonicalPath(target.pathname) === '/') {
        return { soft404: true, reason: 'redirected_to_home' };
      }
    } catch {
      // Ignore URL parse issues
    }
  }
  for (const re of SOFT_404_PATTERNS) {
    if (re.test(trimmed)) {
      return { soft404: true, reason: `soft_404_pattern:${re.source.slice(0, 40)}` };
    }
  }
  return { soft404: false, reason: null };
}

function validateDataBacking(entry, validArticles, validConstituencies) {
  if (!isIndexablePath(entry.path)) {
    return { ok: false, reason: 'non_indexable_path' };
  }
  if (entry.type === 'article' && entry.path.startsWith('/article/')) {
    const slug = entry.path.slice('/article/'.length);
    if (!validArticles.has(slug)) return { ok: false, reason: 'missing_article_data' };
  }
  if (entry.type === 'mla-profile' && entry.path.startsWith('/elections/')) {
    const slug = entry.path.slice('/elections/'.length).toLowerCase();
    if (!validConstituencies.has(slug)) return { ok: false, reason: 'missing_mla_data' };
  }
  if (entry.type === 'article' && (!entry.title || String(entry.title).trim().length < 3)) {
    return { ok: false, reason: 'empty_article_title' };
  }
  return { ok: true, reason: null };
}

function writeJson(relOrAbsPath, data) {
  const full = path.resolve(relOrAbsPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let nextIdx = 0;
  const runners = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (true) {
      const idx = nextIdx++;
      if (idx >= items.length) return;
      results[idx] = await worker(items[idx], idx);
    }
  });
  await Promise.all(runners);
  return results;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const rootDir = process.cwd();
  const candidates = getCandidateIndexableUrls({ siteUrl: SITE_URL, rootDir });
  const validArticles = getValidArticleSlugs(rootDir);
  const validConstituencies = getValidConstituencyKeys(rootDir);

  const verified = [];
  const skippedForbidden = [];
  const skippedNotFound = [];
  const transientErrors = [];
  const nowIso = new Date().toISOString();

  await runPool(candidates, args.concurrency, async (entry) => {
    const dataCheck = validateDataBacking(entry, validArticles, validConstituencies);
    if (!dataCheck.ok) {
      skippedNotFound.push({
        url: entry.url,
        path: entry.path,
        status: 'DATA_INVALID',
        reason: dataCheck.reason,
        checkedAt: nowIso,
      });
      return;
    }

    if (args.offline) {
      verified.push(entry);
      return;
    }

    const checkUrl = `${args.baseUrl}${entry.path}`;
    try {
      const resp = await fetch(checkUrl, {
        method: 'GET',
        redirect: 'follow',
        headers: {
          'user-agent': 'VayuoraSitemapVerifier/1.0 (+https://www.vayuora.com)',
          accept: 'text/html,application/xhtml+xml',
        },
        signal: AbortSignal.timeout(args.timeoutMs),
      });

      if (resp.status === 401 || resp.status === 403) {
        skippedForbidden.push({
          url: entry.url,
          checkedUrl: checkUrl,
          path: entry.path,
          status: resp.status,
          reason: resp.status === 403 ? 'forbidden_403' : 'unauthorized_401',
          checkedAt: nowIso,
        });
        return;
      }

      if (resp.status === 404 || resp.status === 410) {
        skippedNotFound.push({
          url: entry.url,
          checkedUrl: checkUrl,
          path: entry.path,
          status: resp.status,
          reason: resp.status === 410 ? 'gone_410' : 'not_found_404',
          checkedAt: nowIso,
        });
        return;
      }

      if (resp.status >= 200 && resp.status < 300) {
        const html = await resp.text();
        const soft = detectSoft404(html, entry.path, resp.url, args.baseUrl);
        if (soft.soft404) {
          skippedNotFound.push({
            url: entry.url,
            checkedUrl: checkUrl,
            path: entry.path,
            status: resp.status,
            reason: soft.reason,
            checkedAt: nowIso,
          });
          return;
        }
        verified.push(entry);
        return;
      }

      // 5xx or unexpected status: log separately without poisoning clean URLs
      transientErrors.push({
        url: entry.url,
        checkedUrl: checkUrl,
        path: entry.path,
        status: resp.status,
        reason: `http_${resp.status}`,
        checkedAt: nowIso,
      });
    } catch (err) {
      transientErrors.push({
        url: entry.url,
        checkedUrl: checkUrl,
        path: entry.path,
        status: 'NETWORK_ERROR',
        reason: err?.message || String(err),
        checkedAt: nowIso,
      });
    }
  });

  // Preserve deterministic ordering matching candidates
  const verifiedSet = new Set(verified.map((v) => v.path));
  const orderedVerified = candidates
    .filter((c) => verifiedSet.has(c.path))
    .map(({ title: _title, ...rest }) => rest);

  writeJson(args.outManifest, {
    generatedAt: nowIso,
    siteUrl: SITE_URL,
    mode: args.offline ? 'offline-data-check' : 'live-http-check',
    checkedBaseUrl: args.offline ? null : args.baseUrl,
    totalCandidates: candidates.length,
    verifiedCount: orderedVerified.length,
    skippedNotFoundCount: skippedNotFound.length,
    skippedForbiddenCount: skippedForbidden.length,
    transientErrorCount: transientErrors.length,
    urls: orderedVerified,
  });

  writeJson(args.outForbidden, {
    generatedAt: nowIso,
    count: skippedForbidden.length,
    items: skippedForbidden,
  });

  writeJson(args.outNotFound, {
    generatedAt: nowIso,
    count: skippedNotFound.length,
    items: skippedNotFound,
  });

  console.log(
    JSON.stringify(
      {
        mode: args.offline ? 'offline' : 'live',
        baseUrl: args.baseUrl,
        candidates: candidates.length,
        verified: orderedVerified.length,
        skippedNotFound: skippedNotFound.length,
        skippedForbidden: skippedForbidden.length,
        transientErrors: transientErrors.length,
        manifest: args.outManifest,
        forbiddenReport: args.outForbidden,
        notFoundReport: args.outNotFound,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('[verify-sitemap] failed:', err);
  process.exit(1);
});
