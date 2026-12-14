import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: '#F6F4F0', deep: '#EFEBE4', card: '#FFFEFC' },
        ink: { DEFAULT: '#242421', soft: '#4A4741', muted: '#706B64', faint: '#9A948B' },
        line: { DEFAULT: '#E2DDD5', soft: '#EDE9E2', strong: '#D6D1C8' },
        sage: { DEFAULT: '#427354', dark: '#2F5A3F', light: '#DCEEE1', ink: '#245B36' },
        terra: { DEFAULT: '#B4572B', light: '#F8E4D8', ink: '#904C27' },
        amber: { DEFAULT: '#C08A1E', light: '#FFF0CB', ink: '#7D5D14', wash: '#FFF5E5', edge: '#E7D7B8' },
        steel: { light: '#E5EDF5', ink: '#365775' },
        bronze: '#826C4A',
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces Variable"', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(36,36,33,.04), 0 4px 16px -6px rgba(36,36,33,.08)',
        lift: '0 2px 4px rgba(36,36,33,.05), 0 18px 40px -12px rgba(36,36,33,.22)',
      },
      borderRadius: { xl2: '1.125rem' },
      transitionTimingFunction: { 'out-soft': 'cubic-bezier(0.22, 1, 0.36, 1)' },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        'fade-up': { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: {
        shimmer: 'shimmer 1.4s infinite',
        'fade-up': 'fade-up .35s ease-out both',
      },
    },
  },
  plugins: [],
};

export default config;
