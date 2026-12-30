import { SESSION_COOKIE_NAME, buildCookie, jsonResponse } from '../_lib/auth.js';

/**
 * POST /api/auth/logout
 * Clears the HttpOnly admin session cookie.
 */
export async function onRequestPost({ request }) {
  const url = new URL(request.url);
  const isHttps = url.protocol === 'https:';
  return jsonResponse(
    { ok: true },
    200,
    { 'Set-Cookie': buildCookie(SESSION_COOKIE_NAME, '', 0, isHttps) }
  );
}
