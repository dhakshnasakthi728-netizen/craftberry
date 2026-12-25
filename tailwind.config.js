/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FFFDF8',
          100: '#FDF7EE',
          200: '#F7EBDC',
          300: '#EFDCC6',
        },
        berry: {
          50: '#FDF1F4',
          100: '#FBE0E8',
          200: '#F5C3D1',
          300: '#E99BB2',
          400: '#DB7292',
          500: '#C75478',
          600: '#AA3E61',
          700: '#8A3050',
        },
        lavender: {
          50: '#F7F4FB',
          100: '#EDE6F7',
          200: '#DDD0F0',
          300: '#C5AEE5',
          500: '#9A7BC7',
          700: '#6B5196',
        },
        peach: {
          50: '#FFF6F0',
          100: '#FFE9DA',
          200: '#FCD4BC',
          300: '#F7B893',
          500: '#E88C5D',
        },
        cocoa: {
          50: '#F7F1EB',
          100: '#EDE1D5',
          200: '#DCC7B2',
          400: '#B08D70',
          600: '#8A674E',
          700: '#6D503C',
          800: '#503A2B',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Nunito"', 'system-ui', 'sans-serif'],
        script: ['"Caveat"', 'cursive'],
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(110, 80, 60, 0.16)',
        card: '0 12px 32px -14px rgba(110, 80, 60, 0.20)',
        blush: '0 10px 28px -10px rgba(199, 84, 120, 0.28)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-9px) rotate(3deg)' },
        },
        sway: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        sway: 'sway 5s ease-in-out infinite',
        'fade-up': 'fadeUp 0.5s ease-out both',
      },
    },
  },
  plugins: [],
};
