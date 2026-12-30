import {
  SESSION_COOKIE_NAME,
  STATE_COOKIE_NAME,
  parseCookies,
  isUserAllowlisted,
  signSessionToken,
  buildCookie,
} from '../_lib/auth.js';

/**
 * GET /api/auth/callback
 * Exchanges GitHub OAuth code for username, verifies ADMIN_GITHUB_ALLOWLIST,
 * and sets a signed HttpOnly session cookie (never exposes GitHub token to browser).
 */
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const isHttps = url.protocol === 'https:';
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const clearState = buildCookie(STATE_COOKIE_NAME, '', 0, isHttps);

  const redirectError = (reason) =>
    new Response(null, {
      status: 302,
      headers: {
        Location: `${url.origin}/admin/login?error=${encodeURIComponent(reason)}`,
        'Set-Cookie': clearState,
      },
    });

  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET || !env.SESSION_SECRET) {
    return redirectError('server_misconfigured');
  }

  const cookies = parseCookies(request.headers.get('Cookie') || '');
  if (!code || !state || !cookies[STATE_COOKIE_NAME] || cookies[STATE_COOKIE_NAME] !== state) {
    return redirectError('invalid_state');
  }

  try {
    // 1. Exchange code for temporary GitHub OAuth token (stays strictly on server)
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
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
        'User-Agent': 'Vayuora-Media-Admin',
      },
    });
    if (!userRes.ok) {
      return redirectError('github_profile_failed');
    }
    const user = await userRes.json();

    // 3. Enforce allowlist of authorized editors/admins
    if (!isUserAllowlisted(user.login, env)) {
      return redirectError('unauthorized');
    }

    // 4. Sign short-lived HttpOnly session cookie
    const sessionToken = await signSessionToken(
      {
        login: user.login,
        name: user.name || user.login,
        avatar_url: user.avatar_url || '',
        role: 'editor',
      },
      env.SESSION_SECRET
    );

    const headers = new Headers();
    headers.set('Location', `${url.origin}/admin/mla-import`);
    headers.append('Set-Cookie', clearState);
    headers.append('Set-Cookie', buildCookie(SESSION_COOKIE_NAME, sessionToken, 60 * 60 * 12, isHttps));
    headers.set('Cache-Control', 'no-store');

    return new Response(null, { status: 302, headers });
  } catch {
    return redirectError('oauth_exception');
  }
}
