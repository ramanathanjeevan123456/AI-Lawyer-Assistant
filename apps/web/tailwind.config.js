/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        veritax: {
          navy: '#0F172A',
          gold: '#B45309',
          surface: '#F8FAFC',
        },
      },
    },
  },
  plugins: [],
};
