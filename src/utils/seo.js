import { useEffect } from 'react';

/**
 * Lightweight per-route SEO & meta updater (no extra dependency needed)
 */
export function usePageMeta({ title, description, keywords, canonicalPath = '' }) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | Vayuora Media`
      : 'Vayuora Media | विश्वसनीय, तेज़ और तथ्यपरक हिंदी पत्रकारिता';
    document.title = fullTitle;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && description) {
      metaDesc.setAttribute('content', description);
    }

    if (keywords) {
      let metaKeywords = document.querySelector('meta[name="keywords"]');
      if (!metaKeywords) {
        metaKeywords = document.createElement('meta');
        metaKeywords.setAttribute('name', 'keywords');
        document.head.appendChild(metaKeywords);
      }
      metaKeywords.setAttribute('content', keywords);
    }

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', fullTitle);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc && description) ogDesc.setAttribute('content', description);

    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', `https://www.vayuora.com${canonicalPath}`);
  }, [title, description, keywords, canonicalPath]);
}

/**
 * Formats current IST date in Hindi for the Top Utility Bar
 */
export function getFormattedISTDate() {
  try {
    const now = new Date();
    return new Intl.DateTimeFormat('hi-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    }).format(now);
  } catch {
    return 'बुधवार, 30 दिसंबर 2026';
  }
}

export function getFormattedISTTime() {
  try {
    return (
      new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Kolkata',
      }).format(new Date()) + ' IST'
    );
  } catch {
    return '10:15 IST';
  }
}
