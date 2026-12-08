/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        emerald: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        sage: {
          50: '#f6f7f5',
          100: '#e8ebe5',
          200: '#d3d8cd',
          300: '#b6bfad',
          400: '#94a187',
          500: '#758368',
          600: '#5c6851',
          700: '#48523f',
          800: '#3c4335',
          900: '#33392e',
        }
      }
    },
  },
  plugins: [],
}
