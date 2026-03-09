/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
    './providers/**/*.{js,jsx}',
    './hooks/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#ecfdf5',
          100: '#d1fae5',
          500: '#10b981',
          600: '#059669',
          700: '#047857'
        },
        ink: '#0f172a'
      },
      boxShadow: {
        soft: '0 12px 30px -12px rgba(2, 6, 23, 0.25)'
      }
    }
  },
  plugins: []
};
