/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        istm: {
          blue: '#004B87',
          darkBlue: '#002B50',
          teal: '#00A896',
          gold: '#F4A261',
          bgLight: '#F8FAFC',
        },
      },
    },
  },
  plugins: [],
};
