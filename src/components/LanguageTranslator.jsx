import React, { useEffect } from 'react';
import { Globe } from 'lucide-react';

const SCRIPT_ID = 'google-translate-script';

/**
 * Lightweight, free 100+ world language translator powered by Google Translate Element.
 * - Prevents duplicate script injection across React StrictMode / route changes.
 * - Uses native dropdown (.goog-te-combo) styled as a Vayuora Media pill for crisp mobile & desktop UX.
 * - Configured with pageLanguage: 'hi'.
 */
export default function LanguageTranslator() {
  useEffect(() => {
    const initTranslate = () => {
      const container = document.getElementById('google_translate_element');
      if (!container) return;
      if (container.childElementCount > 0) return;
      if (!window.google?.translate?.TranslateElement) return;

      new window.google.translate.TranslateElement(
        {
          pageLanguage: 'hi',
          autoDisplay: false,
          multilanguagePage: true,
        },
        'google_translate_element'
      );
    };

    window.googleTranslateElementInit = initTranslate;

    if (window.google?.translate?.TranslateElement) {
      initTranslate();
      return;
    }

    if (!document.getElementById(SCRIPT_ID)) {
      const script = document.createElement('script');
      script.id = SCRIPT_ID;
      script.src =
        'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);
    }
  }, []);

  return (
    <div
      className="vayuora-translate-pill inline-flex items-center gap-1 bg-brand-primary-light/80 hover:bg-brand-primary-light border border-brand-primary/30 rounded-full pl-2 pr-1 h-[26px] shrink-0 transition-colors notranslate"
      translate="no"
      aria-label="भाषा बदलें (Translate Language)"
    >
      <Globe className="w-3.5 h-3.5 text-brand-primary shrink-0 pointer-events-none" />
      <div id="google_translate_element" className="vayuora-translate-mount" />
    </div>
  );
}
