/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        govDark: '#06111F',
        govDarker: '#081827',
        govDeep: '#0B1F33',
        govBlue: '#2563EB',
        govGreen: '#10B981',
        govCyan: '#22D3EE',
      },
    },
  },
  plugins: [],
}

