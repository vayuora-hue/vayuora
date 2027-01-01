/**
 * GET /api/robots -> rewritten from /robots.txt via vercel.json
 *
 * - Non-production / preview deployments ALWAYS return `Disallow: /`
 *   plus `X-Robots-Tag: noindex, nofollow`.
 * - Production returns `Allow: /`, blocks `/api/` and `/admin/`, and
 *   advertises the canonical production sitemap URL.
 */
import {
  SITE_URL,
  isProductionDeployment,
  buildRobotsTxt,
} from '../src/utils/indexableUrls.js';

export default function handler(req, res) {
  const isProd = isProductionDeployment(process.env);
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');

  if (!isProd) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Cache-Control', 'no-store');
  } else {
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  }

  return res.status(200).send(buildRobotsTxt({ isProd, siteUrl: SITE_URL }));
}
