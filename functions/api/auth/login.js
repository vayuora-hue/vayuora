import { STATE_COOKIE_NAME, buildCookie, jsonResponse } from '../_lib/auth.js';

/**
 * GET /api/auth/login
 * Redirects editor/admin to GitHub OAuth authorize endpoint with CSRF state cookie.
 */
export async function onRequestGet({ request, env }) {
  if (!env.GITHUB_CLIENT_ID) {
    return jsonResponse(
      { error: 'Server missing GITHUB_CLIENT_ID secret. Configure environment variables first.' },
      500
    );
  }

  const url = new URL(request.url);
  const isHttps = url.protocol === 'https:';
  const callbackUrl = `${url.origin}/api/auth/callback`;

  const stateBytes = crypto.getRandomValues(new Uint8Array(16));
  const state = Array.from(stateBytes, (b) => b.toString(16).padStart(2, '0')).join('');

  const authorize = new URL('https://github.com/login/oauth/authorize');
  authorize.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  authorize.searchParams.set('redirect_uri', callbackUrl);
  authorize.searchParams.set('scope', 'read:user');
  authorize.searchParams.set('state', state);

  return new Response(null, {
    status: 302,
    headers: {
      Location: authorize.toString(),
      'Set-Cookie': buildCookie(STATE_COOKIE_NAME, state, 600, isHttps),
      'Cache-Control': 'no-store',
    },
  });
}
