/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Playfair Display', 'serif'],
      },
      colors: {
        sage: {
          50: '#f4f7f4',
          100: '#e6ede6',
          200: '#c8d9c8',
          300: '#9dbc9d',
          400: '#6d9a6d',
          500: '#4a7c4a',
          600: '#3a623a',
          700: '#2f4f2f',
          800: '#273f27',
          900: '#1e321e',
        },
        sand: {
          50: '#fdf8f0',
          100: '#faf0df',
          200: '#f3ddb8',
          300: '#e9c488',
          400: '#dda85a',
          500: '#cc8f38',
        },
        mist: {
          50: '#f0f4f8',
          100: '#d9e5ee',
          200: '#b3cbde',
          300: '#7fafc9',
          400: '#4f90b0',
          500: '#3a7596',
        }
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease forwards',
        'slide-up': 'slideUp 0.4s ease forwards',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'breathe': 'breathe 4s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        slideUp: {
          from: { opacity: 0, transform: 'translateY(12px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.6 },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.2)' },
        }
      }
    },
  },
  plugins: [],
}
