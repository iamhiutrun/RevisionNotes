/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        primary: "#39E079",
        "primary-hover": "#0fd451",
        background: "#f6f8f7",
        "background-light": "#f6f8f7",
        "background-dark": "#122017",
        "surface-light": "#ffffff",
        "surface-dark": "#1a2e22",
        "text-main": "#111813",
        "text-secondary": "#61896f",
        "border-light": "#dbe6df",
        "border-dark": "#2a4032"
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        mono: ["Fira Code", "monospace"]
      },
      borderRadius: {
        DEFAULT: "1rem",
        lg: "2rem",
        xl: "3rem",
        full: "9999px"
      }
    }
  },
  plugins: [
    require('@tailwindcss/forms')
  ],
}
