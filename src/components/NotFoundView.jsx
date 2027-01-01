import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Home } from 'lucide-react';
import { usePageMeta } from '../utils/seo';

export default function NotFoundView({
  title = 'पृष्ठ नहीं मिला (Page Not Found)',
  message = 'क्षमा करें, आप जिस पेज, लेख या विधानसभा प्रोफ़ाइल को खोज रहे हैं वह उपलब्ध नहीं है या हटा दिया गया है।',
  backTo = '/',
  backLabel = 'होम पेज पर जाएं',
}) {
  usePageMeta({
    title: `404 — ${title}`,
    description: message,
    noindex: true,
  });

  return (
    <div className="max-w-[760px] mx-auto px-4 py-12 sm:py-16">
      <div className="bg-white border border-brand-border rounded-2xl shadow-card p-6 sm:p-10 text-center space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-brand-breaking border border-red-200 text-xs font-extrabold">
          <AlertCircle className="w-3.5 h-3.5" />
          404 • NOT FOUND
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-charcoal">{title}</h1>
        <p className="text-sm sm:text-base text-gray-600 leading-relaxed max-w-xl mx-auto">
          {message}
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-brand-primary hover:bg-[#094728] text-white text-sm font-bold transition"
          >
            {backTo === '/' ? <Home className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span>{backLabel}</span>
          </Link>
          <Link
            to="/national"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-gray-300 hover:bg-gray-50 text-brand-charcoal text-sm font-bold transition"
          >
            ताज़ा समाचार
          </Link>
          <Link
            to="/elections"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-gray-300 hover:bg-gray-50 text-brand-charcoal text-sm font-bold transition"
          >
            चुनाव डेटा हब
          </Link>
        </div>
      </div>
    </div>
  );
}
