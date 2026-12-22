/** @type {import('tailwindcss').Config} */
export default {
  content: ['./frontend/index.html', './frontend/src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        forest: {
          950: '#07120c',
          900: '#0b1c13',
          850: '#10261b',
          800: '#153123',
        },
        ivory: {
          50: '#faf7f0',
          100: '#f4efe6',
          200: '#e6dece',
          300: '#cfc3ae',
        },
      },
      boxShadow: {
        soft: '0 18px 40px rgba(25, 41, 31, 0.08)',
        lifted: '0 30px 70px rgba(25, 41, 31, 0.18)',
        float: '0 50px 100px rgba(25, 41, 31, 0.22)',
        inner3d: 'inset 0 2px 0 rgba(255,255,255,0.5), inset 0 -1px 0 rgba(0,0,0,0.05)',
      },
      backgroundImage: {
        'gradient-verdant': 'linear-gradient(135deg, #1d3d2b 0%, #2d6642 50%, #3d8a5a 100%)',
        'gradient-leaf': 'linear-gradient(180deg, #e9f5df 0%, #ddebd8 50%, #dadec7 100%)',
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'shimmer': 'shimmer 1.5s infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      backdropBlur: {
        xs: '2px',
      },
      transitionDuration: {
        400: '400ms',
        600: '600ms',
        800: '800ms',
      },
    },
  },
  plugins: [],
}
