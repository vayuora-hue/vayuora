import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * International-standard floating Back-to-Top button for comfortable long-page reading.
 */
export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="ऊपर वापस जाएं"
      className="fixed bottom-20 md:bottom-6 right-4 z-40 w-11 h-11 rounded-full bg-brand-primary hover:bg-brand-primary-dark text-white shadow-lg flex items-center justify-center transition-all hover:scale-105 focus:outline-none focus:ring-2 focus:ring-brand-breaking focus:ring-offset-2"
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
}
