/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx}",
    "./src/components/**/*.{js,jsx}",
    "./src/context/**/*.{js,jsx}",
    "./src/hooks/**/*.{js,jsx}",
    "./src/services/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#eef6ff",
          100: "#d9ebff",
          500: "#1d4ed8",
          600: "#1e40af",
          700: "#1d3b8b"
        },
        accent: "#f59e0b",
        surface: "#f8fafc",
        ink: "#0f172a"
      },
      boxShadow: {
        panel: "0 24px 60px -24px rgba(15, 23, 42, 0.28)"
      }
    }
  },
  plugins: []
};
