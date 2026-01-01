/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2bee75',
          hover: '#25d567',
        },
        background: {
          light: '#ffffff',
          dark: '#0d1b13',
        },
        surface: {
          light: '#f8f9fa',
          dark: '#1a2e23',
        },
        text: {
          main: '#0d1b13',
          secondary: '#6b7280',
        },
        border: {
          light: '#e5e7eb',
          dark: '#374151',
        },
      },
      fontFamily: {
        display: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
  darkMode: 'class',
}
