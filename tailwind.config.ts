import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#0c0c0d",
        steel: "#141416",
        iron: "#1c1c20",
        mist: "#2a2a30",
        concrete: "#3a3a42",
        bone: "#edece8",
        ash: "#7a7a86",
        accent: "#2fc14e",
        "accent-l": "#57e07b",
        "accent-dim": "rgba(47,193,78,0.12)",
      },
      fontFamily: {
        display: ["var(--font-barlow)", "sans-serif"],
        sans: ["var(--font-dm-sans)", "sans-serif"],
        mono: ["var(--font-jetbrains)", "monospace"],
      },
      keyframes: {
        sheen: {
          "0%, 100%": { backgroundPosition: "0" },
          "50%": { backgroundPosition: "100%" },
        },
        logoIn: {
          "0%": { opacity: "0", transform: "translateY(-6px) scale(.96)" },
          "100%": { opacity: "1", transform: "none" },
        },
        cardScan: {
          "0%": { left: "-60px" },
          "100%": { left: "100%" },
        },
      },
      animation: {
        sheen: "sheen 6s ease-in-out infinite",
        logoIn: "logoIn .6s cubic-bezier(.22,1,.36,1) both",
        cardScan: "cardScan .65s ease-in-out",
      },
    },
  },
  plugins: [],
};

export default config;
