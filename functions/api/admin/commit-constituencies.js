import { getAuthenticatedSession, jsonResponse } from '../_lib/auth.js';

const TARGET_PATH = 'src/data/constituencies.json';
const REQUIRED_STRING_FIELDS = [
  'ac_code',
  'party',
  'term_status',
  'assets_raw',
  'criminal_cases_raw',
  'fact_check_note',
];

function validateConstituenciesSchema(data) {
  if (!Array.isArray(data)) {
    return { valid: false, error: 'Payload "constituencies" must be a JSON array.' };
  }
  if (data.length === 0 || data.length > 500) {
    return { valid: false, error: 'Array length must be between 1 and 500 records.' };
  }

  const seenCodes = new Set();
  for (let i = 0; i < data.length; i += 1) {
    const rec = data[i];
    if (!rec || typeof rec !== 'object' || Array.isArray(rec)) {
      return { valid: false, error: `Record at index ${i} must be an object.` };
    }
    for (const field of REQUIRED_STRING_FIELDS) {
      if (typeof rec[field] !== 'string') {
        return { valid: false, error: `Record #${i + 1} missing string field "${field}".` };
      }
      if (rec[field].length > 1000) {
        return { valid: false, error: `Record #${i + 1} field "${field}" exceeds 1000 chars.` };
      }
    }
    const normalizedCode = rec.ac_code.trim();
    if (!/^\d{1,3}$/.test(normalizedCode)) {
      return { valid: false, error: `Invalid ac_code "${rec.ac_code}" at index ${i}.` };
    }
    if (seenCodes.has(normalizedCode)) {
      return { valid: false, error: `Duplicate ac_code "${normalizedCode}" detected.` };
    }
    seenCodes.add(normalizedCode);
  }

  return { valid: true };
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * POST /api/admin/commit-constituencies
 * 1. Validates signed HttpOnly session cookie + allowlisted GitHub editor.
 * 2. Validates JSON schema strictly before touching the repository.
 * 3. Reads current file SHA & updates src/data/constituencies.json via GitHub Contents API.
 */
export async function onRequestPost({ request, env }) {
  // 1. Authenticate & authorize
  const session = await getAuthenticatedSession(request, env);
  if (!session) {
    return jsonResponse({ error: 'Unauthorized: Please sign in with an allowlisted GitHub account.' }, 401);
  }

  if (!env.GITHUB_TOKEN || !env.GITHUB_REPO) {
    return jsonResponse(
      { error: 'Server misconfigured: Missing GITHUB_TOKEN or GITHUB_REPO env secret.' },
      500
    );
  }

  // 2. Parse & validate payload
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const schemaCheck = validateConstituenciesSchema(body?.constituencies);
  if (!schemaCheck.valid) {
    return jsonResponse({ error: `Schema validation failed: ${schemaCheck.error}` }, 400);
  }

  const branch = env.GITHUB_BRANCH || 'main';
  const repo = env.GITHUB_REPO; // e.g. "vayuora-hue/vayuora"
  const rawMessage = typeof body.commitMessage === 'string' ? body.commitMessage.trim() : '';
  const commitMessage =
    rawMessage || `chore(elections): update constituencies.json via admin importer (@${session.login})`;

  const ghHeaders = {
    Authorization: `Bearer ${env.GITHUB_TOKEN}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'User-Agent': 'Vayuora-Media-Admin-Edge',
  };

  try {
    // 3. Fetch existing file SHA on target branch
    const getUrl = `https://api.github.com/repos/${repo}/contents/${TARGET_PATH}?ref=${encodeURIComponent(branch)}`;
    const existingRes = await fetch(getUrl, { headers: ghHeaders });
    let existingSha;
    if (existingRes.ok) {
      const existingJson = await existingRes.json();
      existingSha = existingJson.sha;
    } else if (existingRes.status !== 404) {
      const errText = await existingRes.text();
      return jsonResponse(
        { error: `Failed to fetch existing file SHA from GitHub (${existingRes.status}): ${errText}` },
        502
      );
    }

    // 4. Commit pretty-printed JSON via GitHub Contents API
    const prettyJson = `${JSON.stringify(body.constituencies, null, 2)}\n`;
    const putBody = {
      message: `${commitMessage}\n\nUpdated-by: @${session.login} via Vayuora Admin`,
      content: utf8ToBase64(prettyJson),
      branch,
    };
    if (existingSha) putBody.sha = existingSha;

    const putUrl = `https://api.github.com/repos/${repo}/contents/${TARGET_PATH}`;
    const putRes = await fetch(putUrl, {
      method: 'PUT',
      headers: ghHeaders,
      body: JSON.stringify(putBody),
    });

    const putJson = await putRes.json();
    if (!putRes.ok) {
      return jsonResponse(
        { error: putJson.message || `GitHub commit failed (${putRes.status}).` },
        putRes.status
      );
    }

    return jsonResponse(
      {
        ok: true,
        commitSha: putJson.commit?.sha,
        commitUrl: putJson.commit?.html_url,
        fileUrl: putJson.content?.html_url,
        updatedRecords: body.constituencies.length,
        updatedBy: session.login,
      },
      200
    );
  } catch (err) {
    return jsonResponse(
      { error: `Commit request failed: ${err?.message || 'Unknown edge error'}` },
      502
    );
  }
}
