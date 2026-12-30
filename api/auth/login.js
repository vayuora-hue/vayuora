import crypto from 'crypto';
import {
  STATE_COOKIE_NAME,
  buildCookie,
  getRequestOrigin,
  sendJson,
} from '../_lib/auth.js';

/**
 * GET /api/auth/login (Vercel Serverless Function)
 * Redirects editor/admin to GitHub OAuth authorize endpoint with CSRF state cookie.
 */
export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { error: 'Method Not Allowed' });
  }

  const clientId = process.env.GITHUB_CLIENT_ID;
  if (!clientId) {
    return sendJson(res, 500, {
      error: 'Server missing GITHUB_CLIENT_ID env var. Configure it in Vercel Project Settings.',
    });
  }

  const { origin, isHttps } = getRequestOrigin(req);
  const callbackUrl = `${origin}/api/auth/callback`;
  const state = crypto.randomBytes(16).toString('hex');

  const authorize = new URL('https://github.com/login/oauth/authorize');
  authorize.searchParams.set('client_id', clientId);
  authorize.searchParams.set('redirect_uri', callbackUrl);
  authorize.searchParams.set('scope', 'read:user');
  authorize.searchParams.set('state', state);

  res.setHeader('Set-Cookie', buildCookie(STATE_COOKIE_NAME, state, 600, isHttps));
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Location', authorize.toString());
  return res.status(302).end();
}
