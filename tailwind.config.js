/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './**/*.{ts,tsx}',
    '!./node_modules/**',
    '!./dist/**',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#080c14',
          darker: '#05070d',
          card: '#0f172a',
          cardHover: '#131e36',
          border: '#1e293b',
          teal: '#00d2b4',
          cyan: '#0ea5e9',
          indigo: '#6366f1',
          emerald: '#10b981',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
