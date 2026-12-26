/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        paper: "rgb(var(--paper) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        forest: "rgb(var(--forest) / <alpha-value>)",
        forestBase: "#1e4d3b",
        clay: "rgb(var(--clay) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)"
      },
      fontFamily: {
        serif: ["Newsreader Variable", "Georgia", "Times New Roman", "serif"],
        sans: ["Manrope Variable", "Arial", "Helvetica", "sans-serif"]
      },
      letterSpacing: { magazine: "0.12em" }
    }
  },
  plugins: []
};
