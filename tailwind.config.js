/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
        primary: '#256af4',
        'background-light': '#f5f6f8',
        'background-dark': '#0E1117',
        'accent-teal': '#2dd4bf',
        'accent-purple': '#a855f7',
      },
      fontFamily: {
        display: ['Inter'],
      },
      borderRadius: {
        DEFAULT: '1rem',
        lg: '2rem',
        xl: '3rem',
        full: '9999px',
      },
    },
  },
  plugins: [],
}
