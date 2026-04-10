/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        'matte-black': '#0B0B0B',
        'charcoal': '#1A1A1A',
        'burnt-orange': '#FF6A00',
        'burnt-orange-hover': '#E65C00',
        'metallic-grey': '#8A8A8A',
        'text-primary': '#FFFFFF',
        'text-secondary': '#CFCFCF',
      },
      fontFamily: {
        'heading': ['Oswald', 'sans-serif'],
        'body': ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
