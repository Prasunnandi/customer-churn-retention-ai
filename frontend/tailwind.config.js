/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        retention: {
          50: '#fdf4ff',
          900: '#581c87',
          950: '#3b0764',
        }
      }
    },
  },
  plugins: [],
}