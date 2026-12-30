import { getAuthenticatedSession, jsonResponse } from '../_lib/auth.js';

/**
 * GET /api/auth/session
 * Returns active allowlisted session state without exposing secrets or GitHub tokens.
 */
export async function onRequestGet({ request, env }) {
  const session = await getAuthenticatedSession(request, env);
  if (!session) {
    return jsonResponse({ authenticated: false, user: null }, 200);
  }
  return jsonResponse(
    {
      authenticated: true,
      user: {
        login: session.login,
        name: session.name,
        avatar_url: session.avatar_url,
        role: session.role || 'editor',
      },
    },
    200
  );
}
