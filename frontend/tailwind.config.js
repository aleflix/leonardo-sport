/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'sport-navy': '#003366',
        'sport-teal': '#00A3A3',
        'sport-lime': '#7CB342',
        'sport-blue-light': '#0055A3',
        'sport-blue-medium': '#004080',
        'sport-green-light': '#9CCC65',
        'sport-green-medium': '#689F38',
      },
      backgroundImage: {
        'sport-gradient': 'linear-gradient(135deg, #003366 0%, #00A3A3 50%, #7CB342 100%)',
        'sport-gradient-button': 'linear-gradient(135deg, #00A3A3, #7CB342)',
      },
    },
  },
  plugins: [
    require('@tailwindcss/typography'),
  ],
}
