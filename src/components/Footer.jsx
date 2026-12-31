import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ShieldCheck, Building2 } from 'lucide-react';
import { NAV_CATEGORIES } from '../data/categories';
import { ORG_META } from '../data/orgMeta';

export default function Footer() {
  return (
    <footer className="bg-gradient-to-b from-[#111827] via-[#0F172A] to-[#081F15] text-gray-300 mt-10 border-t-4 border-brand-primary pb-16 md:pb-0">
      <div className="max-w-[1320px] mx-auto px-4 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 pb-8 border-b border-gray-800">
          {/* Column 1: Brand & Mission */}
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-block notranslate" translate="no" aria-label="Vayuora Media होमपेज">
              <img
                src="/logo-dark.svg"
                alt="Vayuora Media Dark Logo"
                className="h-12 w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed max-w-md">
              {ORG_META.brand} ({ORG_META.domain}) रांची, झारखंड से संचालित एक स्वतंत्र हिंदी डिजिटल न्यूज़ पोर्टल है। स्वामित्व एवं प्रकाशन: <strong className="text-gray-200">{ORG_META.entity}</strong>। संपादक: <strong className="text-gray-200">{ORG_META.proprietorEditorHi}</strong>।
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-emerald-300 bg-emerald-950/60 border border-emerald-800/70 px-3 py-1.5 rounded-full notranslate" translate="no">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>MSME Udyam: <strong className="num-tabular">{ORG_META.udyamNumber}</strong></span>
            </div>
          </div>

          {/* Column 2: Quick Categories */}
          <div className="md:col-span-3">
            <h3 className="text-white font-bold text-base mb-3.5 border-l-2 border-brand-primary pl-2.5">
              प्रमुख श्रेणियां
            </h3>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
              {NAV_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={cat.path}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    {cat.shortLabel}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/states"
                  className="text-emerald-300 hover:text-white transition-colors font-medium"
                >
                  राज्य व UT
                </Link>
              </li>
              <li>
                <Link
                  to="/panchang"
                  className="text-orange-300 hover:text-white transition-colors font-medium"
                >
                  पंचांग व मुहूर्त
                </Link>
              </li>
              <li>
                <Link
                  to="/railways"
                  className="text-emerald-300 hover:text-white transition-colors font-medium"
                >
                  रेलवे व IRCTC
                </Link>
              </li>
              <li>
                <Link
                  to="/markets"
                  className="text-emerald-300 hover:text-white transition-colors font-medium"
                >
                  बाज़ार व वित्त
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & Office */}
          <div className="md:col-span-4">
            <h3 className="text-white font-bold text-base mb-3.5 border-l-2 border-brand-primary pl-2.5">
              संपर्क व कार्यालय
            </h3>
            <ul className="space-y-3 text-sm text-gray-300">
              <li className="flex items-start gap-2.5">
                <Building2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">{ORG_META.entity}</strong> — संपादक: {ORG_META.proprietorEditorEn}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  {ORG_META.addressHi}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div className="flex flex-col gap-0.5">
                  {ORG_META.emails.map((email) => (
                    <a
                      key={email}
                      href={`mailto:${email}`}
                      className="hover:text-white transition-colors break-all"
                    >
                      {email}
                    </a>
                  ))}
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <a
                  href={`tel:${ORG_META.phone.replace(/\s+/g, '')}`}
                  className="hover:text-white transition-colors num-tabular"
                >
                  {ORG_META.phone}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-[13px] text-gray-400">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-2 font-medium text-gray-300">
            <Link to="/about" className="hover:text-emerald-400 transition-colors">
              About (हमारे बारे में)
            </Link>
            <Link to="/editorial-policy" className="hover:text-emerald-400 transition-colors">
              Editorial Policy (संपादकीय नीति)
            </Link>
            <Link to="/privacy-policy" className="hover:text-emerald-400 transition-colors">
              Privacy Policy (गोपनीयता नीति)
            </Link>
          </div>
          <p className="text-center sm:text-right text-gray-500 num-tabular">
            © 2026 Vayuora™ Media ({ORG_META.entity} • {ORG_META.domain}). सर्वाधिकार सुरक्षित।
          </p>
        </div>
      </div>
    </footer>
  );
}
