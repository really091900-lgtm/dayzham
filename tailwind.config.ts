import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { 950: "#0a0b09", 900: "#11130f", 800: "#1a1d17", 700: "#262a21", 600: "#363b2f" },
        moss: { 400: "#9fb36a", 500: "#7f9446", 600: "#5f6f33" },
        blood: { 400: "#e0573f", 500: "#c4381f", 600: "#9a2914" },
        bone: { 100: "#efeadf", 300: "#cfc8b8", 500: "#9c9686" },
      },
      fontFamily: {
        display: ["'Oswald'", "Impact", "sans-serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        noise: "url('/noise.svg')",
      },
      keyframes: {
        flicker: { "0%,100%": { opacity: "1" }, "50%": { opacity: ".55" } },
      },
      animation: { flicker: "flicker 2s ease-in-out infinite" },
    },
  },
  plugins: [],
} satisfies Config;
