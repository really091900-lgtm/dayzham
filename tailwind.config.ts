import type { Config } from "tailwindcss";

/** Дизайн-токены DAYZHAM — меняйте палитру здесь */
export default {
  content: ["./src/**/*.{ts,tsx}", "./preview/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        night: { 950: "#06080b", 900: "#0b1016", 800: "#111821", 700: "#1b2530", 600: "#283543", 500: "#3a4a5b" },
        flare: { 300: "#ffa47a", 400: "#ff7440", 500: "#ff5a1f", 600: "#d8430e" },
        ice: { 50: "#f4f8fb", 100: "#e6edf3", 300: "#b4c3d0", 500: "#7a8a99", 700: "#4c5a68" },
        signal: { 400: "#5ff0b0", 500: "#22d68f" },
      },
      fontFamily: {
        display: ["Unbounded", "Impact", "sans-serif"],
        body: ["Manrope", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      keyframes: {
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        drift: { from: { transform: "translateX(-10%)" }, to: { transform: "translateX(10%)" } },
        fall: { from: { transform: "translateY(-10vh)" }, to: { transform: "translateY(110vh)" } },
        sweep: { to: { transform: "rotate(360deg)" } },
        pulse2: { "0%,100%": { opacity: "1", transform: "scale(1)" }, "50%": { opacity: ".4", transform: "scale(.8)" } },
        dash: { to: { strokeDashoffset: "0" } },
        rise: { from: { opacity: "0", transform: "translateY(24px)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
        drift: "drift 28s ease-in-out infinite alternate",
        "drift-slow": "drift 46s ease-in-out infinite alternate-reverse",
        fall: "fall linear infinite",
        sweep: "sweep 4s linear infinite",
        pulse2: "pulse2 1.6s ease-in-out infinite",
        dash: "dash 6s ease-out forwards",
        rise: "rise .9s cubic-bezier(.2,.7,.2,1) both",
      },
    },
  },
  plugins: [],
} satisfies Config;
