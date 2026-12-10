import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
        pixel: ["var(--font-pixel)", "monospace"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        tiu: {
          50: "#f0f7ff",
          100: "#e0effe",
          200: "#bae0fd",
          300: "#7cc7fb",
          400: "#38a8f7",
          500: "#0e8de8",
          600: "#026fc6",
          700: "#0358a0",
          800: "#074b83",
          900: "#0b3f6e",
          950: "#072849",
        },
        pixel: {
          ink: "#0f172a",
          paper: "#f7f6f1",
          cream: "#fffdf7",
          gold: "#f59e0b",
          emerald: "#10b981",
          rose: "#f43f5e",
          cobalt: "#2563eb",
        },
        accent: {
          gold: "#D4AF37",
          emerald: "#10B981",
        },
      },
      boxShadow: {
        "pixel-sm": "2px 2px 0px #0f172a",
        pixel: "4px 4px 0px #0f172a",
        "pixel-lg": "6px 6px 0px #0f172a",
        "pixel-blue": "4px 4px 0px #0358a0",
        "pixel-gold": "4px 4px 0px #b45309",
      },
    },
  },
  plugins: [],
};
export default config;
