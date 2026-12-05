/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF7F2',
        teal: {
          DEFAULT: '#0F5C63',
          dark: '#0A4449',
          light: '#E3F0F0',
        },
        gold: {
          DEFAULT: '#D4A24C',
          dark: '#B58736',
          light: '#F7EDD9',
        },
        danger: '#C0392B',
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Nyala', 'Abyssinica SIL', 'Noto Sans Ethiopic', 'sans-serif'],
        ethiopic: ['Nyala', 'Abyssinica SIL', 'Kefa', 'Noto Sans Ethiopic', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '16px',
      },
    },
  },
  plugins: [],
};
