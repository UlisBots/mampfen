/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFCFA',
          100: '#FAF8F4',
          200: '#F2EDE4',
          300: '#E5DDD0',
        },
        sage: {
          50: '#F3F7F4',
          100: '#E3ECE5',
          200: '#C6D9CB',
          300: '#9EBBA6',
          400: '#769A80',
          500: '#5B7A63',
          600: '#47624E',
          700: '#374D3D',
          800: '#2A3B2F',
        },
        terracotta: {
          50: '#FDF5F0',
          100: '#F9E6DB',
          500: '#C96D45',
          600: '#A85634',
        },
        ochre: {
          50: '#FDF9EC',
          100: '#F8EECD',
          600: '#9A6E1C',
        },
        ink: {
          900: '#232A25',
          700: '#3D4840',
          500: '#5C6960',
        },
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          '"Helvetica Neue"',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        soft: '0 2px 12px rgba(35, 42, 37, 0.06)',
        card: '0 4px 16px rgba(35, 42, 37, 0.08)',
      },
    },
  },
  plugins: [],
};
