/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        parchment: {
          DEFAULT: '#E0C08D',
          card: '#EFE0C0',
          sand: '#DFBE8B',
          elevated: '#F8ECD3',
          subtle: '#DABA84',
          hairline: '#B38D59',
        },
        navy: {
          DEFAULT: '#1E2448',
          hover: '#2B3363',
          ink: '#171C3B',
        },
        gold: {
          DEFAULT: '#B68135',
          text: '#59350A',
          soft: '#E2C99E',
        },
        terracotta: {
          DEFAULT: '#752B11',
          soft: '#F1D4C8',
        },
        sage: {
          DEFAULT: '#385433',
          soft: '#DCE7D6',
        },
      },
      fontFamily: {
        display: ['Cinzel', 'Georgia', 'serif'],
        script: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        devanagari: ['"Noto Serif Devanagari"', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        parchment: '0 12px 34px -12px rgba(30, 36, 72, 0.14)',
        medallion: '0 24px 60px -15px rgba(138, 90, 30, 0.25)',
      },
    },
  },
  plugins: [],
};
