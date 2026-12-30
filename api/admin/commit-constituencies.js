import { getAuthenticatedSession, sendJson } from '../_lib/auth.js';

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

/**
 * POST /api/admin/commit-constituencies (Vercel Serverless Function)
 * 1. Validates signed HttpOnly session cookie + allowlisted GitHub editor.
 * 2. Validates JSON schema strictly before touching the repository.
 * 3. Reads current file SHA & commits src/data/constituencies.json via GitHub Contents API.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { error: 'Method Not Allowed' });
  }

  // 1. Authenticate & authorize
  const session = getAuthenticatedSession(req);
  if (!session) {
    return sendJson(res, 401, {
      error: 'Unauthorized: Please sign in with an allowlisted GitHub account.',
    });
  }

  const githubToken = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH || 'main';

  if (!githubToken || !repo) {
    return sendJson(res, 500, {
      error: 'Server misconfigured: Missing GITHUB_TOKEN or GITHUB_REPO in Vercel env vars.',
    });
  }

  // 2. Parse & validate payload
  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return sendJson(res, 400, { error: 'Invalid JSON request body.' });
    }
  }
  if (!body || typeof body !== 'object') {
    return sendJson(res, 400, { error: 'Missing JSON request body.' });
  }

  const schemaCheck = validateConstituenciesSchema(body.constituencies);
  if (!schemaCheck.valid) {
    return sendJson(res, 400, { error: `Schema validation failed: ${schemaCheck.error}` });
  }

  const rawMessage = typeof body.commitMessage === 'string' ? body.commitMessage.trim() : '';
  const commitMessage =
    rawMessage ||
    `chore(elections): update constituencies.json via admin importer (@${session.login})`;

  const ghHeaders = {
    Authorization: `Bearer ${githubToken}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
    'User-Agent': 'Vayuora-Media-Admin-Vercel',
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
      return sendJson(res, 502, {
        error: `Failed to fetch existing file SHA from GitHub (${existingRes.status}): ${errText}`,
      });
    }

    // 4. Commit pretty-printed JSON via GitHub Contents API
    const prettyJson = `${JSON.stringify(body.constituencies, null, 2)}\n`;
    const putBody = {
      message: `${commitMessage}\n\nUpdated-by: @${session.login} via Vayuora Admin`,
      content: Buffer.from(prettyJson, 'utf8').toString('base64'),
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
      return sendJson(res, putRes.status, {
        error: putJson.message || `GitHub commit failed (${putRes.status}).`,
      });
    }

    return sendJson(res, 200, {
      ok: true,
      commitSha: putJson.commit?.sha,
      commitUrl: putJson.commit?.html_url,
      fileUrl: putJson.content?.html_url,
      updatedRecords: body.constituencies.length,
      updatedBy: session.login,
    });
  } catch (err) {
    return sendJson(res, 502, {
      error: `Commit request failed: ${err?.message || 'Unknown serverless error'}`,
    });
  }
}
