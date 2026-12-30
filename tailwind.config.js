/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#0D5C34',
          'primary-dark': '#094326',
          'primary-light': '#E8F3EC',
          breaking: '#D32F2F',
          'breaking-dark': '#B71C1C',
          surface: '#F4F6F9',
          charcoal: '#111827',
          'charcoal-muted': '#1F2937',
          border: '#E5E7EB',
        },
      },
      fontFamily: {
        hindi: ['"Noto Sans Devanagari"', '"Mukta"', 'system-ui', 'sans-serif'],
        heading: ['"Mukta"', '"Noto Sans Devanagari"', 'system-ui', 'sans-serif'],
        sans: ['"Mukta"', '"Noto Sans Devanagari"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(17, 24, 39, 0.06), 0 1px 2px rgba(17, 24, 39, 0.04)',
        'card-hover': '0 10px 24px -6px rgba(13, 92, 52, 0.12), 0 4px 10px -4px rgba(17, 24, 39, 0.06)',
        nav: '0 2px 10px rgba(13, 92, 52, 0.18)',
      },
      keyframes: {
        ticker: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        ticker: 'ticker 38s linear infinite',
        'fade-in': 'fadeIn 0.25s ease-out',
      },
    },
  },
  plugins: [],
};
