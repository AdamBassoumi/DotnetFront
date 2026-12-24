/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    screens: { desk: '961px' },
    extend: {
      colors: {
        ink: { DEFAULT: '#2a141a', light: '#54303a' },
        soft: '#6d5359',
        coral: { DEFAULT: '#ff7757', pale: '#ffe9e2', light: '#ffd5c8', line: '#e3bfb4' },
        line: '#ead9d4',
        control: '#98797f',
        danger: { DEFAULT: '#b3261e', dark: '#96201a' },
        off: { DEFAULT: '#e7dcd9', ink: '#6d5a5e' },
        cover: { plum: '#5b2a4a', teal: '#1b6770', gold: '#f3b52f', navy: '#28406e', sand: '#f1dcc0', green: '#2f6a4c' },
      },
      fontFamily: { sans: ['"Familjen Grotesk Variable"', 'system-ui', 'sans-serif'] },
      fontSize: { base: ['1.0625rem', '1.5'] },
      borderWidth: { 1.5: '1.5px' },
      boxShadow: { spine: 'inset -3px 0 0 rgb(0 0 0 / 14%), inset 0 14px 0 -8px rgb(255 255 255 / 28%)' },
      backgroundImage: {
        // A plank under every row of books: 250px of books, 10px of wood, 24px of gap.
        planks: 'repeating-linear-gradient(transparent 0 250px, #2a141a 250px 260px, transparent 260px 284px)',
      },
    },
  },
};
