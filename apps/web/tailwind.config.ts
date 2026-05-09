import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Box CrossFit vibe: charcoal + electric yellow + red accent
        brand: {
          50: '#f7f7f6',
          100: '#ececea',
          200: '#cfcfcb',
          300: '#a8a8a2',
          400: '#737370',
          500: '#4a4a48',
          600: '#2f2f2e',
          700: '#222221',
          800: '#161615',
          900: '#0d0d0d',
        },
        accent: {
          400: '#ffd84d',
          500: '#facc15',
          600: '#eab308',
          700: '#ca8a04',
        },
        danger: {
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
        },
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Impact', 'Bebas Neue', 'Oswald', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
