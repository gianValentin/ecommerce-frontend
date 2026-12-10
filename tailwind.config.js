/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        sand: {
          50: '#FBF8F1',
          100: '#F5F0E4',
          200: '#EADFCE',
          300: '#D9C8B2',
          400: '#C2AA8E',
        },
        ink: {
          200: '#CBC9C3',
          300: '#A9A6A0',
          400: '#807D77',
          500: '#625F5A',
          600: '#4A4844',
          700: '#363531',
          800: '#282A2F',
          900: '#1F2228',
        },
        clay: {
          50: '#FBF0EA',
          100: '#F6DED3',
          200: '#EDC2AF',
          300: '#E09E83',
          400: '#D17957',
          500: '#C15A36',
          600: '#A94728',
          700: '#8C3A20',
          800: '#6F2E1A',
          900: '#4E2012',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [
    /* require('@tailwindcss/aspect-ratio') */
  ],
}
