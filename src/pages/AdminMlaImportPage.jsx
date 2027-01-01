import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileWarning,
  FileText,
  GitCommitHorizontal,
  Download,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import existingConstituencies from '../data/constituencies.json';
import { usePageMeta } from '../utils/seo';

const MAPPED_FIELDS = [
  { key: 'ac_code', label: 'AC Code (required)', aliases: ['ac', 'ac code', 'ac_code', 'constituency no', 'सीट संख्या', 'क्रमांक'] },
  { key: 'party', label: 'Party', aliases: ['party', 'दल', 'political party'] },
  { key: 'term_status', label: 'Term Status', aliases: ['term', 'term_status', 'term status', 'कार्यकाल', 'स्थिति'] },
  { key: 'assets_raw', label: 'Assets (Raw)', aliases: ['assets', 'assets_raw', 'declared assets', 'संपत्ति', 'घोषित संपत्ति'] },
  { key: 'criminal_cases_raw', label: 'Criminal Cases (Raw)', aliases: ['criminal', 'criminal_cases_raw', 'cases', 'आपराधिक', 'मामले'] },
  { key: 'fact_check_note', label: 'Fact-Check Note', aliases: ['fact', 'fact_check_note', 'fact check', 'note', 'टिप्पणी', 'सत्यापन'] },
];

function normalizeText(str = '') {
  return String(str).replace(/\s+/g, ' ').trim();
}

function parseHtmlTablesOrParagraphs(html, rawText) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const tables = Array.from(doc.querySelectorAll('table'));

  // Case A: Word document contains a structured table
  if (tables.length > 0) {
    const firstTable = tables[0];
    const rows = Array.from(firstTable.querySelectorAll('tr')).map((tr) =>
      Array.from(tr.querySelectorAll('th, td')).map((cell) => normalizeText(cell.textContent))
    );
    const nonEmpty = rows.filter((r) => r.some(Boolean));
    if (nonEmpty.length >= 2) {
      return {
        mode: 'table',
        headers: nonEmpty[0],
        rows: nonEmpty.slice(1),
      };
    }
  }

  // Case B: Free-form paragraphs ("AC 175 | Party: BJP | Assets: ₹6.21 Cr ...")
  const lines = rawText
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const kvRecord = {};
  const headers = ['Field', 'Value'];
  const rows = [];
  lines.forEach((line) => {
    const acMatch = line.match(/\bAC\s*[:#-]?\s*(\d{1,3})\b/i);
    if (acMatch && !kvRecord.ac_code) {
      kvRecord.ac_code = acMatch[1];
    }
    const colonIdx = line.indexOf(':');
    if (colonIdx > 0 && colonIdx < 40) {
      const k = line.slice(0, colonIdx).trim();
      const v = line.slice(colonIdx + 1).trim();
      if (k && v) rows.push([k, v]);
    }
  });

  return {
    mode: 'text',
    headers,
    rows,
    detectedSingle: kvRecord,
    rawPreview: lines.slice(0, 12).join('\n'),
  };
}

function guessColumnMapping(headers) {
  const map = {};
  MAPPED_FIELDS.forEach((field) => {
    const match = headers.findIndex((h) => {
      const lower = h.toLowerCase();
      return field.aliases.some((alias) => lower.includes(alias));
    });
    map[field.key] = match >= 0 ? String(match) : '';
  });
  return map;
}

export default function AdminMlaImportPage({ user }) {
  const navigate = useNavigate();

  usePageMeta({
    title: 'MLA .docx Importer — Vayuora Admin',
    description: 'Upload .docx MLA records, map fields, review diffs, and commit constituencies.json to GitHub.',
    canonicalPath: '/admin/mla-import',
    noindex: true,
  });

  const [dragActive, setDragActive] = useState(false);
  const [fileError, setFileError] = useState('');
  const [fileName, setFileName] = useState('');
  const [parsing, setParsing] = useState(false);
  const [parsed, setParsed] = useState(null);
  const [rawPreview, setRawPreview] = useState('');

  // Field mapping state (maps schema key -> column index string for table mode)
  const [columnMap, setColumnMap] = useState(() =>
    Object.fromEntries(MAPPED_FIELDS.map((f) => [f.key, '']))
  );

  // Manual/single record override for quick text-doc mapping or fine-tuning
  const [manualDraft, setManualDraft] = useState({
    ac_code: '175',
    party: '',
    term_status: '',
    assets_raw: '',
    criminal_cases_raw: '',
    fact_check_note: '',
  });

  const [commitMessage, setCommitMessage] = useState(
    'chore(elections): update UP MLA records via admin .docx importer'
  );
  const [committing, setCommitting] = useState(false);
  const [commitResult, setCommitResult] = useState(null);
  const [commitError, setCommitError] = useState('');

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
    navigate('/admin/login');
  };

  const processFile = async (file) => {
    setFileError('');
    setCommitResult(null);
    setCommitError('');
    if (!file) return;

    const lowerName = file.name.toLowerCase();

    // Explicitly reject .zip uploads with clear instruction to extract .docx
    if (lowerName.endsWith('.zip') || file.type === 'application/zip' || file.type === 'application/x-zip-compressed') {
      setParsed(null);
      setFileName('');
      setFileError(
        'ZIP archive rejected: Please extract the .zip file on your computer first, then upload the extracted .docx Word document inside it.'
      );
      return;
    }

    if (!lowerName.endsWith('.docx')) {
      setParsed(null);
      setFileName('');
      setFileError(
        `Unsupported file "${file.name}". Only Microsoft Word (.docx) files are accepted by the client-side parser.`
      );
      return;
    }

    setParsing(true);
    setFileName(file.name);

    try {
      const [{ default: mammoth }, arrayBuffer] = await Promise.all([
        import('mammoth'),
        file.arrayBuffer(),
      ]);
      const [htmlResult, textResult] = await Promise.all([
        mammoth.convertToHtml({ arrayBuffer }),
        mammoth.extractRawText({ arrayBuffer }),
      ]);

      const structured = parseHtmlTablesOrParagraphs(htmlResult.value || '', textResult.value || '');
      setParsed(structured);
      setRawPreview(
        (textResult.value || '').split(/\n+/).map((l) => l.trim()).filter(Boolean).slice(0, 14).join('\n')
      );

      if (structured.mode === 'table') {
        setColumnMap(guessColumnMapping(structured.headers));
      } else {
        // Best-effort populate manual draft from key:value lines
        const nextDraft = { ...manualDraft };
        if (structured.detectedSingle?.ac_code) {
          nextDraft.ac_code = structured.detectedSingle.ac_code;
        }
        structured.rows.forEach(([k, v]) => {
          const lk = k.toLowerCase();
          if (lk.includes('party') || lk.includes('दल')) nextDraft.party = v;
          if (lk.includes('term') || lk.includes('कार्यकाल')) nextDraft.term_status = v;
          if (lk.includes('asset') || lk.includes('संपत्ति')) nextDraft.assets_raw = v;
          if (lk.includes('criminal') || lk.includes('मामले') || lk.includes('आपराधिक')) nextDraft.criminal_cases_raw = v;
          if (lk.includes('fact') || lk.includes('note') || lk.includes('टिप्पणी')) nextDraft.fact_check_note = v;
        });
        setManualDraft(nextDraft);
      }
    } catch (err) {
      setFileError(`Could not parse .docx file: ${err?.message || 'Corrupted or unsupported document.'}`);
      setParsed(null);
    } finally {
      setParsing(false);
    }
  };

  // Compute incoming patch records from either mapped table rows or manual draft
  const incomingUpdates = useMemo(() => {
    if (parsed?.mode === 'table' && columnMap.ac_code !== '') {
      const acIdx = Number(columnMap.ac_code);
      return parsed.rows
        .map((row) => {
          const rawCode = String(row[acIdx] || '').replace(/\D/g, '');
          if (!rawCode) return null;
          const rec = { ac_code: rawCode };
          MAPPED_FIELDS.forEach((f) => {
            if (f.key === 'ac_code') return;
            if (columnMap[f.key] !== '') {
              rec[f.key] = normalizeText(row[Number(columnMap[f.key])] || '');
            }
          });
          return rec;
        })
        .filter(Boolean);
    }

    // Fallback: single-record draft if any field besides ac_code is filled
    const cleanedCode = String(manualDraft.ac_code || '').replace(/\D/g, '');
    const hasChanges = ['party', 'term_status', 'assets_raw', 'criminal_cases_raw', 'fact_check_note'].some(
      (k) => Boolean(manualDraft[k]?.trim())
    );
    if (cleanedCode && hasChanges) {
      const rec = { ac_code: cleanedCode };
      ['party', 'term_status', 'assets_raw', 'criminal_cases_raw', 'fact_check_note'].forEach((k) => {
        if (manualDraft[k]?.trim()) rec[k] = manualDraft[k].trim();
      });
      return [rec];
    }
    return [];
  }, [parsed, columnMap, manualDraft]);

  // Merge incoming updates into existing constituencies.json & compute field-level diff
  const { mergedConstituencies, diffs, changedFieldCount } = useMemo(() => {
    const byCode = new Map(existingConstituencies.map((c) => [String(c.ac_code), { ...c }]));
    const diffList = [];
    let fieldCount = 0;
    const today = new Date().toISOString().slice(0, 10);

    incomingUpdates.forEach((patch) => {
      const code = String(patch.ac_code);
      const oldRec = byCode.get(code) || {
        ac_code: code,
        constituency_name: `AC ${code}`,
        english_name: `AC ${code}`,
        district: 'UP',
        mla_name: 'TBD',
        party: '',
        term_status: '',
        assets_raw: '',
        criminal_cases_raw: '',
        fact_check_note: '',
        verification_status: 'सत्यापन प्रगति पर',
        updated_at: today,
      };

      const nextRec = { ...oldRec };
      const fieldChanges = [];

      ['party', 'term_status', 'assets_raw', 'criminal_cases_raw', 'fact_check_note'].forEach((field) => {
        if (patch[field] !== undefined && patch[field] !== '' && patch[field] !== oldRec[field]) {
          fieldChanges.push({ field, oldVal: oldRec[field] || '—', newVal: patch[field] });
          nextRec[field] = patch[field];
          fieldCount += 1;
        }
      });

      if (fieldChanges.length > 0) {
        nextRec.updated_at = today;
        byCode.set(code, nextRec);
        diffList.push({
          ac_code: code,
          constituency_name: nextRec.constituency_name,
          mla_name: nextRec.mla_name,
          changes: fieldChanges,
        });
      }
    });

    return {
      mergedConstituencies: Array.from(byCode.values()),
      diffs: diffList,
      changedFieldCount: fieldCount,
    };
  }, [incomingUpdates]);

  const handleDownloadJson = () => {
    const blob = new Blob([`${JSON.stringify(mergedConstituencies, null, 2)}\n`], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'constituencies.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleCommitToGitHub = async () => {
    setCommitError('');
    setCommitResult(null);
    setCommitting(true);

    try {
      const res = await fetch('/api/admin/commit-constituencies', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          constituencies: mergedConstituencies,
          commitMessage: commitMessage.trim(),
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'Serverless endpoint /api/admin/commit-constituencies is not running in this environment. Use "Download constituencies.json" or deploy to Vercel.'
        );
      }
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || `Commit failed (HTTP ${res.status}).`);
      }
      setCommitResult(json);
    } catch (err) {
      setCommitError(err?.message || 'Unable to commit changes to GitHub.');
    } finally {
      setCommitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-surface flex flex-col">
      {/* Admin Top Header */}
      <header className="bg-brand-charcoal text-white border-b-4 border-brand-primary sticky top-0 z-40">
        <div className="max-w-[1280px] mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/" className="shrink-0">
              <img src="/logo-dark.svg" alt="Vayuora Media" className="h-9 w-auto object-contain" />
            </Link>
            <span className="hidden sm:inline-block w-px h-6 bg-white/20" />
            <span className="hidden sm:inline-block text-sm font-bold text-emerald-300 truncate">
              MLA .docx Importer
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {user && (
              <div className="hidden md:flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-3 py-1 text-xs">
                {user.avatar_url && (
                  <img src={user.avatar_url} alt={user.login} className="w-5 h-5 rounded-full" />
                )}
                <span className="font-bold">@{user.login}</span>
              </div>
            )}
            <Link
              to="/elections"
              className="text-xs font-bold text-gray-300 hover:text-white inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Data Hub
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-brand-breaking text-xs font-bold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6">
        {/* Intro Strip */}
        <div className="bg-white border border-brand-border rounded-2xl shadow-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 border-l-brand-primary">
          <div>
            <h1 className="text-2xl font-extrabold text-brand-charcoal">
              UP 403 MLA Data Import Workflow
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Upload a Word <code>.docx</code> file (parsed client-side via <strong>mammoth</strong>), map fields to <code>src/data/constituencies.json</code>, verify the diff, and commit straight to GitHub.
            </p>
          </div>
          <div className="text-xs font-bold text-brand-primary bg-brand-primary-light px-3 py-2 rounded-xl shrink-0 num-tabular">
            Base Records: {existingConstituencies.length} AC entries
          </div>
        </div>

        {/* Step 1: Client-side .docx Uploader */}
        <section className="bg-white border border-brand-border rounded-2xl shadow-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-brand-charcoal">
              1. Upload MLA Report (<code>.docx</code> only)
            </h2>
            {fileName && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-primary bg-brand-primary-light px-2.5 py-1 rounded-full">
                <FileText className="w-3.5 h-3.5" />
                {fileName}
              </span>
            )}
          </div>

          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer.files?.[0];
              processFile(file);
            }}
            className={`block border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
              dragActive
                ? 'border-brand-primary bg-brand-primary-light/50'
                : 'border-gray-300 bg-brand-surface/50 hover:border-brand-primary'
            }`}
          >
            <input
              type="file"
              accept=".docx,.zip"
              className="hidden"
              onChange={(e) => processFile(e.target.files?.[0])}
            />
            <UploadCloud className="w-10 h-10 text-brand-primary mx-auto mb-2" />
            <p className="text-[15px] font-bold text-brand-charcoal">
              {parsing ? 'Parsing .docx in browser...' : 'Drop your .docx file here, or click to browse'}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Processed 100% locally in your browser with Mammoth. <strong>.zip files are rejected</strong> — extract the .docx first.
            </p>
          </label>

          {fileError && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 border-l-4 border-l-brand-breaking rounded-xl p-4 flex items-start gap-2.5 text-sm text-red-900"
            >
              <FileWarning className="w-5 h-5 text-brand-breaking shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold">Upload Rejected</p>
                <p className="mt-0.5">{fileError}</p>
              </div>
            </div>
          )}

          {rawPreview && (
            <details className="bg-brand-surface border border-gray-200 rounded-xl p-3 text-xs">
              <summary className="font-bold text-gray-700 cursor-pointer">
                Preview extracted raw text from {fileName}
              </summary>
              <pre className="mt-2 whitespace-pre-wrap text-gray-600 font-mono max-h-40 overflow-y-auto">
                {rawPreview}
              </pre>
            </details>
          )}
        </section>

        {/* Step 2: Field Mapper (Table Column Mapper OR Manual Draft Editor) */}
        <section className="bg-white border border-brand-border rounded-2xl shadow-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold text-brand-charcoal">
              2. Field Mapper (<code>constituencies.json</code>)
            </h2>
            <span className="text-xs text-gray-500">
              {parsed?.mode === 'table'
                ? `Detected table with ${parsed.headers.length} columns & ${parsed.rows.length} rows`
                : 'Map a single AC record directly or upload a .docx table'}
            </span>
          </div>

          {parsed?.mode === 'table' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {MAPPED_FIELDS.map((field) => (
                <div key={field.key} className="space-y-1">
                  <label className="block text-xs font-bold text-gray-700">{field.label}</label>
                  <select
                    value={columnMap[field.key]}
                    onChange={(e) => setColumnMap((m) => ({ ...m, [field.key]: e.target.value }))}
                    className="w-full h-10 px-3 text-sm font-semibold bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                  >
                    <option value="">— Skip / Keep existing —</option>
                    {parsed.headers.map((h, idx) => (
                      <option key={`${idx}-${h}`} value={String(idx)}>
                        Col {idx + 1}: {h || '(empty)'}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">AC Code</label>
                <select
                  value={manualDraft.ac_code}
                  onChange={(e) => setManualDraft((d) => ({ ...d, ac_code: e.target.value }))}
                  className="w-full h-10 px-3 text-sm font-semibold bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                >
                  {existingConstituencies.map((c) => (
                    <option key={c.ac_code} value={c.ac_code}>
                      AC {c.ac_code} — {c.constituency_name} ({c.mla_name})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">party</label>
                <input
                  type="text"
                  value={manualDraft.party}
                  onChange={(e) => setManualDraft((d) => ({ ...d, party: e.target.value }))}
                  placeholder="e.g., BJP, SP, BSP, INC, AD-S"
                  className="w-full h-10 px-3 text-sm bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">term_status</label>
                <input
                  type="text"
                  value={manualDraft.term_status}
                  onChange={(e) => setManualDraft((d) => ({ ...d, term_status: e.target.value }))}
                  placeholder="e.g., Sitting MLA (18वीं विधानसभा)"
                  className="w-full h-10 px-3 text-sm bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">assets_raw</label>
                <input
                  type="text"
                  value={manualDraft.assets_raw}
                  onChange={(e) => setManualDraft((d) => ({ ...d, assets_raw: e.target.value }))}
                  placeholder="e.g., ₹6.50 करोड़ (देनदारी: ₹80 लाख)"
                  className="w-full h-10 px-3 text-sm bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">criminal_cases_raw</label>
                <input
                  type="text"
                  value={manualDraft.criminal_cases_raw}
                  onChange={(e) => setManualDraft((d) => ({ ...d, criminal_cases_raw: e.target.value }))}
                  placeholder="e.g., 0 लंबित"
                  className="w-full h-10 px-3 text-sm bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-gray-700">fact_check_note</label>
                <input
                  type="text"
                  value={manualDraft.fact_check_note}
                  onChange={(e) => setManualDraft((d) => ({ ...d, fact_check_note: e.target.value }))}
                  placeholder="e.g., Verified with ECI Form-26 PDF"
                  className="w-full h-10 px-3 text-sm bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
                />
              </div>
            </div>
          )}
        </section>

        {/* Step 3: Old vs New Diff Viewer */}
        <section className="bg-white border border-brand-border rounded-2xl shadow-card overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-2 bg-brand-surface/50">
            <h2 className="text-lg font-extrabold text-brand-charcoal">
              3. Old vs New Diff Preview
            </h2>
            <span
              className={`text-xs font-extrabold px-2.5 py-1 rounded-full num-tabular ${
                changedFieldCount > 0
                  ? 'bg-brand-primary-light text-brand-primary'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              {diffs.length} AC(s) • {changedFieldCount} field change(s)
            </span>
          </div>

          {diffs.length === 0 ? (
            <div className="p-8 text-center text-sm text-gray-500">
              No changes detected yet against <code>src/data/constituencies.json</code>. Upload a <code>.docx</code> file or enter updated fields above to inspect the diff.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-brand-surface text-xs uppercase text-gray-600 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 font-bold">AC / MLA</th>
                    <th className="px-4 py-3 font-bold">Field</th>
                    <th className="px-4 py-3 font-bold">Old Value</th>
                    <th className="px-4 py-3 font-bold">New Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {diffs.flatMap((entry) =>
                    entry.changes.map((chg, idx) => (
                      <tr key={`${entry.ac_code}-${chg.field}`} className="hover:bg-brand-surface/40">
                        <td className="px-4 py-3 align-top whitespace-nowrap">
                          {idx === 0 && (
                            <div>
                              <span className="inline-block text-xs font-extrabold bg-brand-primary-light text-brand-primary px-2 py-0.5 rounded num-tabular">
                                AC {entry.ac_code}
                              </span>
                              <p className="text-xs font-bold text-gray-700 mt-0.5">
                                {entry.constituency_name} ({entry.mla_name})
                              </p>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs font-bold text-gray-700">
                          {chg.field}
                        </td>
                        <td className="px-4 py-3 bg-red-50/60 text-brand-breaking line-through">
                          {chg.oldVal}
                        </td>
                        <td className="px-4 py-3 bg-brand-primary-light/60 text-brand-primary font-bold">
                          <span className="inline-flex items-center gap-1.5">
                            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                            {chg.newVal}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Step 4: Commit to GitHub + Download Fallback */}
        <section className="bg-white border border-brand-border rounded-2xl shadow-card p-5 space-y-4">
          <h2 className="text-lg font-extrabold text-brand-charcoal">
            4. Publish Changes
          </h2>

          <div className="space-y-1.5">
            <label htmlFor="commit-msg" className="block text-xs font-bold text-gray-600">
              Git Commit Message
            </label>
            <input
              id="commit-msg"
              type="text"
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              className="w-full h-10 px-3 text-sm bg-brand-surface border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={committing || changedFieldCount === 0}
              onClick={handleCommitToGitHub}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary-dark disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-bold text-sm shadow-sm transition-colors"
            >
              {committing ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <GitCommitHorizontal className="w-4 h-4" />
              )}
              <span>{committing ? 'Committing...' : 'Commit to GitHub'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-charcoal hover:bg-black text-white font-bold text-sm transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download constituencies.json</span>
            </button>
          </div>

          {commitError && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 border-l-4 border-l-brand-breaking rounded-xl p-4 flex items-start gap-2.5 text-sm text-red-900"
            >
              <AlertTriangle className="w-5 h-5 text-brand-breaking shrink-0 mt-0.5" />
              <span>{commitError}</span>
            </div>
          )}

          {commitResult?.ok && (
            <div className="bg-brand-primary-light border border-brand-primary/30 rounded-xl p-4 flex items-start gap-2.5 text-sm text-brand-primary">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-extrabold">
                  Committed {commitResult.updatedRecords} records to GitHub as @{commitResult.updatedBy}!
                </p>
                {commitResult.commitUrl && (
                  <a
                    href={commitResult.commitUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 underline font-bold text-xs"
                  >
                    View commit {commitResult.commitSha?.slice(0, 7)}{' '}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
