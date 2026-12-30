import { getAuthenticatedSession, sendJson } from '../_lib/auth.js';

/**
 * GET /api/auth/session (Vercel Serverless Function)
 * Verifies HttpOnly signed session cookie and returns user state (no tokens).
 */
export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { error: 'Method Not Allowed' });
  }

  const session = getAuthenticatedSession(req);
  if (!session) {
    return sendJson(res, 200, { authenticated: false, user: null });
  }

  return sendJson(res, 200, {
    authenticated: true,
    user: {
      login: session.login,
      name: session.name,
      avatar_url: session.avatar_url,
      role: session.role || 'editor',
    },
  });
}
