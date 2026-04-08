/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ember: "#f97316",
        steel: "#0f172a",
        slateblue: "#1e293b",
        glow: "#fb923c"
      },
      boxShadow: {
        panel: "0 20px 60px rgba(15, 23, 42, 0.35)"
      }
    }
  },
  plugins: []
};
