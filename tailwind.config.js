/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{html,js,svelte,ts}'],
  theme: {
    extend: {
      colors: {
        primary: '#ff0000',
        secondary: '#00ff00', 
        accent: '#0000ff',
        neutral: '#000000',
        'base-100': '#ffffff',
      }
    },
  },
  plugins: [require('daisyui')],
  daisyui: {
    themes: [
      {
        glixtz: {
          "primary": "#ff0000",
          "secondary": "#00ff00", 
          "accent": "#0000ff",
          "neutral": "#000000",
          "base-100": "#ffffff",
          "base-200": "#f5f5f5",
          "base-300": "#e5e5e5",
          "info": "#3abff8",
          "success": "#36d399",
          "warning": "#fbbd23",
          "error": "#f87272",
        },
      },
    ],
  },
}
