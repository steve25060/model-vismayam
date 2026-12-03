/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        parchment: {
          DEFAULT: '#FBF6EC',
          elevated: '#FFFDF8',
          subtle: '#F3E8D2',
          hairline: '#DFCFAF',
        },
        navy: {
          DEFAULT: '#1E2448',
          hover: '#2B3363',
          ink: '#171C3B',
        },
        gold: {
          DEFAULT: '#B68135',
          text: '#8A5A1E',
          soft: '#DFCFAF',
        },
        terracotta: {
          DEFAULT: '#9E4726',
          soft: '#F8EAE4',
        },
        sage: {
          DEFAULT: '#4B6A44',
          soft: '#EAF1E8',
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
