import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Github, ShieldCheck, AlertTriangle, ArrowLeft, Lock } from 'lucide-react';
import { usePageMeta } from '../utils/seo';

const ERROR_MESSAGES = {
  unauthorized:
    'Your GitHub account is not on the Vayuora Media editor allowlist (ADMIN_GITHUB_ALLOWLIST). Contact the site administrator for access.',
  invalid_state: 'OAuth security verification failed (invalid state). Please try signing in again.',
  oauth_failed: 'GitHub sign-in could not be completed. Please try again.',
  github_profile_failed: 'Could not read your GitHub profile. Please retry.',
  server_misconfigured:
    'Server OAuth environment variables are not configured yet (GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET / SESSION_SECRET).',
  oauth_exception: 'Unexpected authentication error. Please try again in a moment.',
};

export default function AdminLoginPage() {
  const [searchParams] = useSearchParams();
  const errorKey = searchParams.get('error');
  const errorMessage = errorKey ? ERROR_MESSAGES[errorKey] || 'Sign-in failed. Please retry.' : '';

  usePageMeta({
    title: 'Admin Login — Vayuora Media Editorial Desk',
    description: 'WordPress-free GitHub OAuth sign-in for authorized Vayuora Media editors.',
    canonicalPath: '/admin/login',
    noindex: true,
  });

  return (
    <div className="min-h-screen bg-brand-surface flex flex-col">
      {/* Minimal Charcoal Top Strip */}
      <header className="bg-brand-charcoal border-b-4 border-brand-primary px-4 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <Link to="/" className="inline-flex items-center gap-2.5" aria-label="Vayuora Media">
            <img src="/logo-dark.svg" alt="Vayuora Media" className="h-9 w-auto object-contain" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gray-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Portal</span>
          </Link>
        </div>
      </header>

      {/* Main Login Card */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-brand-border rounded-2xl shadow-card overflow-hidden">
          <div className="bg-brand-primary text-white p-6 text-center">
            <div className="w-12 h-12 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center mx-auto mb-3">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold">Editorial Admin Desk</h1>
            <p className="text-sm text-emerald-100 mt-1">
              WordPress-free GitHub CMS for Vayuora Media
            </p>
          </div>

          <div className="p-6 sm:p-7 space-y-5">
            {errorMessage && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 border-l-4 border-l-brand-breaking rounded-lg p-3.5 flex items-start gap-2.5 text-sm text-red-900"
              >
                <AlertTriangle className="w-4 h-4 text-brand-breaking shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <p className="text-sm text-gray-600 leading-relaxed text-center">
              Sign in with your authorized GitHub account to import UP 403 MLA <code>.docx</code> updates, review diffs, and commit directly to <code>src/data/constituencies.json</code>.
            </p>

            {/* Real server-side OAuth redirect — NO hardcoded passwords or tokens in client code */}
            <a
              href="/api/auth/login"
              className="w-full h-12 inline-flex items-center justify-center gap-2.5 rounded-xl bg-brand-charcoal hover:bg-black text-white font-bold text-[15px] shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2"
            >
              <Github className="w-5 h-5" />
              <span>Sign in with GitHub</span>
            </a>

            <div className="bg-brand-primary-light/70 border border-brand-primary/20 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-brand-primary">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-0.5 leading-relaxed">
                <p className="font-bold">Zero-Password, Allowlist-Enforced Security</p>
                <p className="text-gray-700">
                  Access is verified server-side via <code>HttpOnly</code> signed session cookies against <code>ADMIN_GITHUB_ALLOWLIST</code>. No passwords or tokens are stored in browser code.
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100 text-center text-[11.5px] text-gray-400">
              Vayuora Media • Ranchi, Jharkhand • Vercel Serverless Auth
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
