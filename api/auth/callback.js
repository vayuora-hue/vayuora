import {
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  parseCookies,
  isUserAllowlisted,
  signSessionToken,
  buildCookie,
  getRequestOrigin,
} from '../_lib/auth.js';

/**
 * GET /api/auth/callback (Vercel Serverless Function)
 * Exchanges GitHub OAuth code, enforces ADMIN_GITHUB_ALLOWLIST,
 * and sets a signed HttpOnly session cookie (never exposes token to client).
 */
export default async function handler(req, res) {
  const { origin, isHttps } = getRequestOrigin(req);
  const clearState = buildCookie(STATE_COOKIE_NAME, '', 0, isHttps);

  const redirectError = (reason) => {
    res.setHeader('Set-Cookie', clearState);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Location', `${origin}/admin/login?error=${encodeURIComponent(reason)}`);
    return res.status(302).end();
  };

  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const sessionSecret = process.env.SESSION_SECRET;

  if (!clientId || !clientSecret || !sessionSecret) {
    return redirectError('server_misconfigured');
  }

  const code = req.query?.code;
  const state = req.query?.state;
  const cookies = parseCookies(req.headers.cookie || '');

  if (!code || !state || !cookies[STATE_COOKIE_NAME] || cookies[STATE_COOKIE_NAME] !== state) {
    return redirectError('invalid_state');
  }

  try {
    // 1. Exchange OAuth code for temporary GitHub token (server-only)
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code: String(code),
      }),
    });

    const tokenJson = await tokenRes.json();
    if (!tokenJson.access_token) {
      return redirectError('oauth_failed');
    }

    // 2. Fetch GitHub user profile
    const userRes = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${tokenJson.access_token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Vayuora-Media-Admin-Vercel',
      },
    });
    if (!userRes.ok) {
      return redirectError('github_profile_failed');
    }
    const user = await userRes.json();

    // 3. Enforce allowlist
    if (!isUserAllowlisted(user.login)) {
      return redirectError('unauthorized');
    }

    // 4. Sign short-lived HttpOnly session cookie
    const sessionToken = signSessionToken(
      {
        login: user.login,
        name: user.name || user.login,
        avatar_url: user.avatar_url || '',
        role: 'editor',
      },
      sessionSecret
    );

    res.setHeader('Set-Cookie', [
      clearState,
      buildCookie(SESSION_COOKIE_NAME, sessionToken, 60 * 60 * 12, isHttps),
    ]);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Location', `${origin}/admin/mla-import`);
    return res.status(302).end();
  } catch {
    return redirectError('oauth_exception');
  }
}
