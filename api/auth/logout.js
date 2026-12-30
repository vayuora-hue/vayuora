import {
  SESSION_COOKIE_NAME,
  buildCookie,
  getRequestOrigin,
  sendJson,
} from '../_lib/auth.js';

/**
 * POST /api/auth/logout (Vercel Serverless Function)
 * Clears the HttpOnly admin session cookie.
 */
export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Method Not Allowed' });
  }

  const { isHttps } = getRequestOrigin(req);
  res.setHeader('Set-Cookie', buildCookie(SESSION_COOKIE_NAME, '', 0, isHttps));
  return sendJson(res, 200, { ok: true });
}
