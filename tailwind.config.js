/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        shield: {
          red: '#E53E3E',
          orange: '#DD6B20',
          yellow: '#D69E2E',
          green: '#38A169',
          dark: '#0D1117',
          card: '#161B22',
          border: '#30363D',
        }
      },
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      }
    },
  },
  plugins: [],
};
