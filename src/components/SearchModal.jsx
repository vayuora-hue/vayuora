import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { X, Search, FileText, MapPin, ArrowRight } from 'lucide-react';
import { ARTICLES } from '../data/articles';
import { CONSTITUENCIES } from '../data/constituencies';

export default function SearchModal({ open, onClose }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();
  const matchedArticles = q
    ? ARTICLES.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.categoryLabel.toLowerCase().includes(q)
      ).slice(0, 5)
    : ARTICLES.slice(0, 4);

  const matchedAC = q
    ? CONSTITUENCIES.filter(
        (c) =>
          c.acCode.includes(q) ||
          c.constituencyName.toLowerCase().includes(q) ||
          c.englishName.toLowerCase().includes(q) ||
          c.mlaName.toLowerCase().includes(q) ||
          c.district.toLowerCase().includes(q) ||
          c.party.toLowerCase().includes(q)
      ).slice(0, 4)
    : CONSTITUENCIES.slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm flex items-start justify-center pt-12 sm:pt-20 px-3"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="समाचार और विधानसभा खोज"
    >
      <div
        className="w-full max-w-2xl bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden animate-fade-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-gray-200 bg-brand-surface/50">
          <Search className="w-5 h-5 text-brand-primary shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="खबरें, जिले, विधायक या AC नंबर खोजें (जैसे 175, रांची, इटावा)..."
            className="flex-1 bg-transparent text-[15px] text-gray-900 placeholder:text-gray-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="p-1.5 rounded-full hover:bg-gray-200 text-gray-500 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-4 space-y-5">
          {/* Constituency Results */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
              {q ? 'मिलान वाली विधानसभा सीटें' : 'चर्चित UP 403 सीटें'}
            </h3>
            {matchedAC.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {matchedAC.map((ac) => (
                  <Link
                    key={ac.acCode}
                    to={`/elections/${ac.acCode}`}
                    onClick={onClose}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-gray-200 hover:border-brand-primary hover:bg-brand-primary-light/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-brand-primary num-tabular">
                        AC {ac.acCode} • {ac.party}
                      </p>
                      <p className="text-sm font-bold text-gray-900 truncate">
                        {ac.constituencyName} — {ac.mlaName}
                      </p>
                    </div>
                    <MapPin className="w-4 h-4 text-gray-400 shrink-0" />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">कोई विधानसभा सीट नहीं मिली।</p>
            )}
          </div>

          {/* Article Results */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
              {q ? 'मिलान वाले समाचार' : 'ताज़ा प्रमुख खबरें'}
            </h3>
            {matchedArticles.length > 0 ? (
              <ul className="divide-y divide-gray-100">
                {matchedArticles.map((art) => (
                  <li key={art.id}>
                    <Link
                      to={`/article/${art.slug}`}
                      onClick={onClose}
                      className="flex items-start gap-3 py-2.5 group"
                    >
                      <FileText className="w-4 h-4 text-brand-primary shrink-0 mt-1" />
                      <div className="min-w-0 flex-1">
                        <p className="text-[14.5px] font-semibold text-gray-900 group-hover:text-brand-primary transition-colors line-clamp-2">
                          {art.title}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">{art.subLabel || art.categoryLabel}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-brand-primary shrink-0 mt-1" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-500">कोई समाचार नहीं मिला।</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
