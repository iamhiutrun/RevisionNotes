/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2bee75',
          hover: '#24c460',
          dark: '#24c460',
          pale: '#dcfce7',
        },
        background: {
          DEFAULT: '#f8fcf9',
          light: '#f8fcf9',
          dark: '#102217',
        },
        surface: {
          DEFAULT: '#ffffff',
          light: '#ffffff',
          dark: '#1a2e22',
        },
        text: {
          main: '#0d1b13',
          muted: '#52665a',
          light: '#8fa397',
          secondary: '#4a5c54',
        }
      },
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        mono: ['Fira Code', 'monospace'],
      },
      borderRadius: {
        'card': '1rem',
        'button': '1.5rem',
        'large': '2rem',
        'xl': '2rem',
        '2xl': '2.5rem',
        '3xl': '3rem',
      },
      boxShadow: {
        'soft': '0 8px 30px -4px rgba(0, 0, 0, 0.04)',
        'card': '0 2px 10px rgba(0, 0, 0, 0.03), 0 0 1px rgba(0,0,0,0.05)',
        'btn': '0 4px 0 0 #24c460',
        'btn-hover': '0 2px 0 0 #24c460',
        'btn-active': '0 0 0 0 #24c460',
        'btn-ghost': '0 4px 0 0 #e5e7eb',
        'btn-ghost-hover': '0 2px 0 0 #e5e7eb',
      }
    },
  },
  plugins: [],
}
