/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      boxShadow: {
        soft: '0 20px 60px -30px rgba(15, 23, 42, 0.35)',
      },
      colors: {
        ink: '#101828',
        mist: '#f7f8fb',
      },
    },
  },
  plugins: [],
};
