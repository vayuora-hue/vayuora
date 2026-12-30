import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ShieldCheck } from 'lucide-react';
import { NAV_CATEGORIES } from '../data/categories';

export default function Footer() {
  return (
    <footer className="bg-brand-charcoal text-gray-300 mt-10 border-t-4 border-brand-primary pb-16 md:pb-0">
      <div className="max-w-[1320px] mx-auto px-4 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 pb-8 border-b border-gray-800">
          {/* Column 1: Brand & Mission */}
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-block" aria-label="Vayuora Media होमपेज">
              <img
                src="/logo-dark.svg"
                alt="Vayuora Media Dark Logo"
                className="h-12 w-auto object-contain"
              />
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed max-w-md">
              Vayuora Media (www.vayuora.com) रांची, झारखंड से संचालित एक स्वतंत्र हिंदी डिजिटल न्यूज़ पोर्टल है। हमारा उद्देश्य झारखंड, उत्तर प्रदेश व देश-दुनिया की खबरें बिना किसी पक्षपात, तेज़ी और तथ्यपरक डेटा विश्लेषण के साथ पाठकों तक पहुंचाना है।
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-emerald-300 bg-emerald-950/60 border border-emerald-800/70 px-3 py-1.5 rounded-full">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Google News & तथ्य-जांच मानकों के अनुरूप संपादकीय प्रक्रिया</span>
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
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>
                  Vayuora Media न्यूज़ रूम,<br />
                  रांची, झारखंड — 834001, भारत
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <a
                  href="mailto:vayuoragst@gmail.com"
                  className="hover:text-white transition-colors break-all"
                >
                  vayuoragst@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <a
                  href="tel:+917033404615"
                  className="hover:text-white transition-colors num-tabular"
                >
                  +91 7033404615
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
            © 2026 Vayuora Media (www.vayuora.com). सर्वाधिकार सुरक्षित।
          </p>
        </div>
      </div>
    </footer>
  );
}
