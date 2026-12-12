/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['Orbitron', 'Space Grotesk', 'sans-serif'],
        heading: ['Space Grotesk', 'Inter', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        technest: {
          black: '#020409',
          surface: '#060b16',
          panel: '#0a1224',
          blue: '#0077ff',
          cyan: '#00e5ff',
          sky: '#38bdf8',
        },
      },
      boxShadow: {
        neon: '0 0 20px rgba(0, 229, 255, 0.28), 0 0 45px rgba(0, 119, 255, 0.18)',
        'neon-strong': '0 0 28px rgba(0, 229, 255, 0.45), 0 0 70px rgba(0, 119, 255, 0.35)',
      },
      backgroundImage: {
        'grid-pattern':
          'linear-gradient(to right, rgba(0, 229, 255, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 229, 255, 0.06) 1px, transparent 1px)',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
