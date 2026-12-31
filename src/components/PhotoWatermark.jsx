import React from 'react';

const LOGO_MAP = {
  dark: '/logos/vayuora-watermark-dark.svg',
  light: '/logos/vayuora-watermark-light.svg',
  badge: '/logos/vayuora-watermark-badge.svg',
};

/**
 * Displays the Vayuora™ Media brand logo watermark on editorial photos.
 * Variant auto-matches each photo's bottom-right corner tone:
 * - 'dark': white text logo for dark corners
 * - 'light': frosted light pill with charcoal text for bright corners
 * - 'badge': high-contrast emerald pill for busy/mid-tone corners
 */
export default function PhotoWatermark({ variant = 'badge', size = 'md' }) {
  const src = LOGO_MAP[variant] || LOGO_MAP.badge;
  const sizeClass =
    size === 'sm'
      ? 'h-5 sm:h-6 bottom-1.5 right-1.5'
      : size === 'lg'
        ? 'h-8 sm:h-10 bottom-2.5 right-2.5 sm:bottom-3 sm:right-3'
        : 'h-6 sm:h-8 bottom-2 right-2';

  return (
    <img
      src={src}
      alt="Vayuora™ Media"
      aria-hidden="true"
      draggable="false"
      className={`pointer-events-none select-none absolute w-auto opacity-95 drop-shadow-sm notranslate ${sizeClass}`}
    />
  );
}
