import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        mantto: {
          bg: "#0a0a0a",
          surface: "#111111",
          "surface-2": "#1a1a1a",
          border: "rgba(255,255,255,0.08)",
          "border-light": "rgba(255,255,255,0.12)",
          accent: "#0A84FF",
          "accent-hover": "#409CFF",
          "text-primary": "rgba(255,255,255,0.92)",
          "text-secondary": "rgba(255,255,255,0.56)",
          "text-tertiary": "rgba(255,255,255,0.32)",
          glass: "rgba(255,255,255,0.06)",
          "glass-hover": "rgba(255,255,255,0.10)",
          "glass-border": "rgba(255,255,255,0.12)",
          success: "#30D158",
          warning: "#FFD60A",
          error: "#FF453A",
          locked: "rgba(255,69,58,0.15)",
        },
      },
      fontFamily: {
        sans: [
          "SF Pro Display",
          "SF Pro Text",
          "-apple-system",
          "BlinkMacSystemFont",
          "system-ui",
          "sans-serif",
        ],
      },
      borderRadius: {
        glass: "20px",
        "glass-lg": "28px",
        sheet: "32px",
      },
      backdropBlur: {
        glass: "40px",
        "glass-heavy": "72px",
      },
      boxShadow: {
        glass:
          "0 0 0 1px rgba(255,255,255,0.06), 0 8px 32px rgba(0,0,0,0.4)",
        "glass-hover":
          "0 0 0 1px rgba(255,255,255,0.10), 0 12px 40px rgba(0,0,0,0.5)",
        fab: "0 8px 32px rgba(10,132,255,0.4), 0 0 0 1px rgba(10,132,255,0.2)",
      },
      animation: {
        "fab-pulse": "fabPulse 2s ease-in-out infinite",
        "slide-up": "slideUp 0.4s cubic-bezier(0.32, 0.72, 0, 1)",
      },
      keyframes: {
        fabPulse: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.05)" },
        },
        slideUp: {
          "0%": { transform: "translateY(100%)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
