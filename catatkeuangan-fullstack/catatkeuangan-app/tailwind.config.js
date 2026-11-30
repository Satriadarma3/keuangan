/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Palet Lavender Cloud
        page: '#FAF8FF',
        soft: '#EDE9FE',
        border: '#E4DEF7',
        inputBorder: '#D8CFF5',
        ink: '#1E1B2E',
        muted: '#5B5675',
        muted2: '#4B4766',
        brand: {
          DEFAULT: '#7C3AED',
          hover: '#6D28D9',
          dark: '#5B21B6',
          darker: '#4C1D95',
          text: '#4B2FA0',
        },
        teal: {
          DEFAULT: '#0891B2',
          soft: '#E0F4F8',
          text: '#0E7490',
          dark: '#0B5F75',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
