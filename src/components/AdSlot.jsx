import React from 'react';

/**
 * Reusable CLS-safe AdSense placeholder component.
 * Reserves exact fixed height before ad script loads so Cumulative Layout Shift stays 0.
 */
const VARIANT_STYLES = {
  leaderboard: {
    container: 'w-full h-[60px] sm:h-[76px] lg:h-[90px] max-w-[728px]',
    label: '728 × 90 विज्ञापन स्थान (AdSense Leaderboard)',
  },
  headerCompact: {
    container: 'w-full h-[46px] lg:h-[52px] max-w-[728px]',
    label: '728 × 90 विज्ञापन स्थान (AdSense Leaderboard)',
  },
  rectangle: {
    container: 'w-full h-[250px]',
    label: '300 × 250 विज्ञापन स्थान (AdSense Medium Rectangle)',
  },
  inArticle: {
    container: 'w-full h-[110px] sm:h-[120px]',
    label: 'इन-आर्टिकल विज्ञापन स्थान (Responsive AdSense Unit)',
  },
  banner: {
    container: 'w-full h-[90px] sm:h-[100px]',
    label: 'रिस्पॉन्सिव बैनर विज्ञापन (AdSense Fluid Banner)',
  },
};

export default function AdSlot({ variant = 'rectangle', className = '', labelOverride }) {
  const preset = VARIANT_STYLES[variant] || VARIANT_STYLES.rectangle;

  return (
    <aside
      aria-label="विज्ञापन स्थान"
      data-ad-slot={variant}
      className={`${preset.container} ${className} bg-[#F8FAFC] border border-dashed border-gray-300 rounded-md flex flex-col items-center justify-center px-3 text-center overflow-hidden select-none`}
    >
      <span className="text-[11px] sm:text-xs font-medium text-gray-400 tracking-wide">
        {labelOverride || preset.label}
      </span>
    </aside>
  );
}
