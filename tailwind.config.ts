import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/shared/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "var(--font-sans)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "var(--font-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      colors: {
        term: {
          void: "#040705",
          bg: "#060a08",
          surface: "#0d1410",
          elevated: "#142019",
          border: "#1c2b22",
          control: "#2a4033",
          muted: "#7f9f8b",
          silver: "#a7c4b2",
          text: "#d9f0e0",
          bright: "#f0fdf4",
          ink: "#041108",
        },
        phosphor: {
          DEFAULT: "#22c55e",
          bright: "#4ade80",
          deep: "#16a34a",
          soft: "#86efac",
        },
        tealSig: {
          DEFAULT: "#2dd4bf",
          soft: "#5eead4",
        },
      },
    },
  },
  plugins: [],
};

export default config;
