/**
 * Vercel Serverless Route Guard for dynamic SEO routes (/elections/:slug, /article/:slug)
 *
 * Ensures missing dynamic routes (e.g., deleted/nonexistent MLA .docx profiles or
 * missing article slugs) return a REAL HTTP 404 with `X-Robots-Tag: noindex, nofollow`
 * instead of an SPA soft-404 (HTTP 200).
 *
 * Valid slugs serve dist/index.html with HTTP 200 so the React SPA boots seamlessly.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  getValidArticleSlugs,
  getValidConstituencyKeys,
} from '../src/utils/indexableUrls.js';

const NOT_FOUND_HTML = `<!doctype html>
<html lang="hi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="noindex, nofollow" />
    <title>404 — पृष्ठ नहीं मिला | Vayuora Media</title>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; background: #F5F7F6; color: #111827; margin: 0; padding: 24px; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
      .card { background: #fff; border: 1px solid #E5E7EB; border-radius: 16px; padding: 36px 28px; max-width: 520px; width: 100%; text-align: center; box-shadow: 0 8px 24px rgba(0,0,0,0.06); }
      .code { display: inline-block; background: #FEF2F2; color: #D32F2F; font-weight: 800; font-size: 13px; padding: 4px 12px; border-radius: 999px; margin-bottom: 12px; }
      h1 { font-size: 24px; margin: 8px 0 12px; }
      p { color: #4B5563; font-size: 15px; line-height: 1.6; margin: 0 0 24px; }
      .links { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
      a { text-decoration: none; padding: 10px 18px; border-radius: 8px; font-weight: 700; font-size: 14px; }
      .primary { background: #0D5C34; color: #fff; }
      .secondary { border: 1px solid #D1D5DB; color: #111827; background: #fff; }
    </style>
  </head>
  <body>
    <main class="card">
      <span class="code">HTTP 404</span>
      <h1>पृष्ठ नहीं मिला (Page Not Found)</h1>
      <p>क्षमा करें, आप जिस लेख या विधानसभा प्रोफ़ाइल को खोज रहे हैं वह उपलब्ध नहीं है या हटा दिया गया है।</p>
      <div class="links">
        <a class="primary" href="/">होम पेज पर जाएं</a>
        <a class="secondary" href="/elections">चुनाव डेटा हब</a>
        <a class="secondary" href="/national">ताज़ा समाचार</a>
      </div>
    </main>
  </body>
</html>`;

let cachedSpaHtml = null;
function loadSpaHtml() {
  if (cachedSpaHtml) return cachedSpaHtml;
  const candidates = [
    path.join(process.cwd(), 'dist/index.html'),
    path.join(process.cwd(), 'index.html'),
  ];
  for (const p of candidates) {
    try {
      const content = fs.readFileSync(p, 'utf8');
      if (content && content.includes('id="root"')) {
        cachedSpaHtml = content;
        return content;
      }
    } catch {
      // Try next candidate
    }
  }
  return null;
}

export default function handler(req, res) {
  const type = String(req.query?.type || '').trim().toLowerCase();
  const rawSlug = String(req.query?.slug || '').trim();
  const slug = decodeURIComponent(rawSlug).trim();

  let isValid = false;
  if (slug && !slug.includes('/') && !slug.includes('..')) {
    if (type === 'election') {
      const validKeys = getValidConstituencyKeys(process.cwd());
      const lowered = slug.toLowerCase();
      isValid = validKeys.has(lowered);
    } else if (type === 'article') {
      const validSlugs = getValidArticleSlugs(process.cwd());
      isValid = validSlugs.has(slug);
    }
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');

  if (!isValid) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(404).send(NOT_FOUND_HTML);
  }

  const html = loadSpaHtml();
  if (!html) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    return res.status(404).send(NOT_FOUND_HTML);
  }

  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  return res.status(200).send(html);
}
