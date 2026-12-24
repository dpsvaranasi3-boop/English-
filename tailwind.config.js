/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#05080f',
          900: '#0a0f1e',
          800: '#0f1730',
          700: '#16203f',
          600: '#1e2c52',
        },
        charcoal: {
          900: '#14161a',
          800: '#1c1f26',
          700: '#262a33',
        },
        gold: {
          50: '#fdf7e6',
          100: '#faedc4',
          300: '#e8c977',
          400: '#d9b45a',
          500: '#c99a3b',
          600: '#a97e2c',
          700: '#866322',
        },
        ivory: {
          50: '#fdfbf5',
          100: '#f7f2e4',
          200: '#efe7d3',
          300: '#e3d8bf',
        },
      },
      fontFamily: {
        display: ['"Palatino Linotype"', 'Palatino', 'Georgia', '"Times New Roman"', 'serif'],
        ui: ['system-ui', '-apple-system', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        'gold-lg': '0 10px 40px -8px rgba(201, 154, 59, 0.45)',
        'gold-sm': '0 4px 18px -6px rgba(201, 154, 59, 0.5)',
        'inner-glass': 'inset 0 1px 0 rgba(255,255,255,0.12)',
        'deep': '0 24px 60px -20px rgba(0,0,0,0.75)',
      },
      keyframes: {
        floatY: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
        pulseGold: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(201,154,59,0.45)' },
          '50%': { boxShadow: '0 0 0 12px rgba(201,154,59,0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(28px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.92)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.03)' },
        },
        ticker: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        'float-y': 'floatY 5s ease-in-out infinite',
        'shimmer': 'shimmer 2.6s linear infinite',
        'pulse-gold': 'pulseGold 2.4s ease-out infinite',
        'slide-up': 'slideUp 0.55s cubic-bezier(0.22,1,0.36,1) both',
        'slide-down': 'slideDown 0.45s cubic-bezier(0.22,1,0.36,1) both',
        'fade-in': 'fadeIn 0.5s ease both',
        'scale-in': 'scaleIn 0.45s cubic-bezier(0.22,1,0.36,1) both',
        'breathe': 'breathe 3.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
