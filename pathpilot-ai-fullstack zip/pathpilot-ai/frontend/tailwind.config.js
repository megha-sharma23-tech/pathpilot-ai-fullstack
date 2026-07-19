/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#161A33",
          light: "#232A52",
          deep: "#0D0F1F",
        },
        gold: {
          DEFAULT: "#E8A93B",
          light: "#F4C878",
          dark: "#C7872A",
        },
        slate: {
          custom: "#5B6178",
          darkmode: "#A3A8C4",
        },
        cream: "#FAF9F5",
        mint: "#2F9E6E",
        surface: {
          dark: "#1C1F3A",
        },
        bgdark: "#0A0B16",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      backgroundImage: {
        "path-dots": "radial-gradient(circle, #E8A93B 1.5px, transparent 1.5px)",
      },
    },
  },
  plugins: [],
}
