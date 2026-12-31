/**
 * Vayuora Media — Automated Wikimedia Commons Real Editorial Image Fetcher
 * Fetches public-domain / CC-licensed landscape photos (1200px wide) and writes
 * full attribution logs to IMAGE_CREDITS_AUTO.md.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUTPUT_DIR = path.join(ROOT, 'public', 'images', 'editorial');
const CREDITS_FILE = path.join(ROOT, 'IMAGE_CREDITS_AUTO.md');
const MANIFEST_FILE = path.join(OUTPUT_DIR, 'manifest.json');

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const DESKS = {
  jharkhand: ['Ranchi city Jharkhand', 'Ranchi Jharkhand', 'Patratu Valley Jharkhand'],
  bihar: ['Patna Ganga river', 'Gandhi Setu Patna', 'Patna Bihar'],
  uttar_pradesh: ['Vidhan Bhawan Lucknow'],
  uttarakhand: ['Kedarnath temple Uttarakhand', 'Kedarnath temple', 'Badrinath temple'],
  himachal: ['Shimla winter snow', 'Shimla Ridge Himachal', 'Manali Himachal Pradesh'],
  punjab: ['Golden Temple Amritsar Punjab'],
  telangana: ['Charminar Hyderabad', 'Hyderabad skyline Hussain Sagar'],
  karnataka: ['Vidhana Soudha', 'Bangalore skyline', 'Mysore Palace'],
  dehradun: ['Dehradun Clock Tower Uttarakhand'],
  rishikesh: ['Laxman Jhula', 'Ram Jhula', 'Rishikesh bridge', 'Ganges Rishikesh', 'Haridwar ghat'],
  hubballi: ['Hubballi Karnataka city'],
  hyderabad: ['Hyderabad metro rail'],
  kiriburu: ['Saranda forest', 'Jharkhand forest hills', 'Kiriburu Jharkhand'],
  siwan: ['Siwan', 'Bihar fields', 'Rajgir Bihar'],
  udaipur: ['Lake Pichola Udaipur'],
  nepal: ['Kathmandu valley Nepal'],
  hetauda: ['Hetauda', 'Makwanpur', 'Nepal highway'],
  kathmandu: ['Pashupatinath Temple', 'Boudhanath Stupa Kathmandu'],
  japan: ['Tokyo skyline', 'Tokyo night', 'Mount Fuji'],
  newjersey_tech: ['Jersey City skyline', 'Manhattan Jersey City skyline', 'Exchange Place Jersey City'],
};

const HEADERS = {
  'User-Agent': 'VayuoraMediaBot/1.0 (https://www.vayuora.com; vayuora@gmail.com)',
  Accept: 'application/json',
};

const SKIP_TITLE_RE = /\b(map|logo|coat[ _]of[ _]arms|flag|seal|stamp|poster|diagram|chart|icon|plan|locator|emblem|banner|sketch|svg|pdf|vector|drawing)\b/i;

function stripHtml(str = '') {
  return String(str)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function safeExtFromUrl(urlStr) {
  const ext = path.extname(new URL(urlStr).pathname).toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) return ext === '.jpeg' ? '.jpg' : ext;
  return '.jpg';
}

function isGoodLicense(lic = '') {
  const s = lic.toLowerCase();
  return s.includes('cc') || s.includes('public domain') || s.includes('pd') || s.includes('open');
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function searchBestImage(queries) {
  const list = Array.isArray(queries) ? queries : [queries];
  for (const query of list) {
    const apiUrl =
      'https://commons.wikimedia.org/w/api.php?action=query&generator=search' +
      `&gsrnamespace=6&gsrsearch=${encodeURIComponent(`${query} filetype:bitmap`)}&gsrlimit=20` +
      '&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1200&format=json';

    const data = await fetchJson(apiUrl);
    const pages = Object.values(data?.query?.pages || {});
    if (!pages.length) continue;

    const candidates = [];
    for (const page of pages) {
      const info = page?.imageinfo?.[0];
      if (!info) continue;
      const title = page.title || '';
      if (SKIP_TITLE_RE.test(title)) continue;

      const mime = (info.mime || '').toLowerCase();
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(mime)) continue;

      const w = Number(info.width || 0);
      const h = Number(info.height || 0);
      if (w < 640 || h < 360) continue;

      const ratio = w / h;
      if (ratio < 1.15 || ratio > 2.4) continue; // strictly landscape for 16:9 cards!

      const meta = info.extmetadata || {};
      const lic = stripHtml(meta.LicenseShortName?.value || '');
      const artist = stripHtml(meta.Artist?.value || 'Wikimedia Contributor') || 'Wikimedia Contributor';
      const downloadUrl = info.thumburl || info.url;
      const sourceUrl = info.descriptionurl || info.url;

      let score = 0;
      if (w >= 1200) score += 25;
      if (mime === 'image/jpeg') score += 15;
      if (isGoodLicense(lic)) score += 15;
      score -= Math.abs(ratio - 1.77) * 12;

      candidates.push({ title, downloadUrl, sourceUrl, lic: lic || 'Check Wikimedia', artist, w, h, ratio, score, query });
    }

    candidates.sort((a, b) => b.score - a.score);
    if (candidates[0]) return candidates[0];
    await delay(250);
  }
  return null;
}

async function downloadFile(url, dest) {
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(25000) });
  if (!res.ok) throw new Error(`Download HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 5000) throw new Error(`File too small (${buf.length} bytes)`);
  fs.writeFileSync(dest, buf);
  return buf.length;
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const credits = [
    '# Vayuora Media — Auto-Fetched Editorial Image Credits',
    '',
    'All photos below were sourced from Wikimedia Commons under Public Domain or Creative Commons licenses.',
    'Please retain attribution when displaying or redistributing images under CC BY / CC BY-SA terms.',
    '',
  ];
  const existingManifest = fs.existsSync(MANIFEST_FILE)
    ? JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'))
    : {};
  const manifest = { ...existingManifest };
  let ok = 0;
  let failed = 0;

  for (const [slug, queries] of Object.entries(DESKS)) {
    const existing = manifest[slug];
    if (existing && fs.existsSync(path.join(ROOT, 'public', existing.path))) {
      credits.push(
        `- **${slug}** (\`${existing.path}\`): License=\`${existing.license}\` | Credit=${existing.artist} | Source=${existing.source} | Size=${Math.round(existing.bytes / 1024)} KB`
      );
      console.log(`[SKIP] ${slug} already downloaded (${existing.path})`);
      ok += 1;
      continue;
    }

    try {
      const picked = await searchBestImage(queries);
      if (!picked) {
        const label = Array.isArray(queries) ? queries.join(' / ') : queries;
        console.log(`[MISS] ${slug} — no suitable image for "${label}"`);
        credits.push(`- **${slug}**: No result found for \`${label}\` (use Brand Card fallback)`);
        failed += 1;
        continue;
      }

      const ext = safeExtFromUrl(picked.downloadUrl);
      const filename = `${slug}${ext}`;
      const dest = path.join(OUTPUT_DIR, filename);
      const bytes = await downloadFile(picked.downloadUrl, dest);
      const webPath = `/images/editorial/${filename}`;

      manifest[slug] = {
        path: webPath,
        title: picked.title,
        license: picked.lic,
        artist: picked.artist,
        source: picked.sourceUrl,
        bytes,
        query: picked.query,
      };

      credits.push(
        `- **${slug}** (\`${webPath}\`): License=\`${picked.lic}\` | Credit=${picked.artist} | Source=${picked.sourceUrl} | Size=${Math.round(bytes / 1024)} KB`
      );
      console.log(`[OK] ${slug} -> ${filename} (${Math.round(bytes / 1024)} KB, ${picked.lic})`);
      ok += 1;
    } catch (err) {
      console.log(`[ERR] ${slug} -> ${err.message}`);
      credits.push(`- **${slug}**: Error (\`${err.message}\`)`);
      failed += 1;
    }
    await delay(500);
  }

  credits.push('');
  credits.push(`_Generated on ${new Date().toISOString()} — ${ok} downloaded, ${failed} failed._`);
  credits.push('');

  fs.writeFileSync(CREDITS_FILE, credits.join('\n'), 'utf8');
  fs.writeFileSync(MANIFEST_FILE, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`\nDONE: ${ok} downloaded, ${failed} failed. Credits saved to IMAGE_CREDITS_AUTO.md`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
