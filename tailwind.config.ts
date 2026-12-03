import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1rem",
    },
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      colors: {
        surface: {
          DEFAULT: "#06070a",
          elevated: "#0d111a",
          card: "rgba(255,255,255,0.035)",
          border: "rgba(255,255,255,0.09)",
        },
      },
      boxShadow: {
        soft: "inset 0 1px 0 rgba(255,255,255,0.08), 0 12px 32px rgba(0,0,0,0.45)",
        glow: "0 0 0 1px rgba(56,189,248,0.18) inset, 0 12px 36px -8px rgba(56,189,248,0.35)",
      },
      dropShadow: {
        glow: "0 10px 30px rgba(56,189,248,0.35)",
      },
      backgroundImage: {
        "obsidian-aurora":
          "radial-gradient(900px 500px at 15% -10%, rgba(99,102,241,0.14), transparent 60%), radial-gradient(850px 520px at 85% 5%, rgba(56,189,248,0.12), transparent 60%), radial-gradient(700px 460px at 50% 105%, rgba(16,185,129,0.1), transparent 65%)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-5px)" },
        },
        shine: {
          "0%": { transform: "translateX(-120%)" },
          "100%": { transform: "translateX(220%)" },
        },
        blink: {
          "0%, 92%, 100%": { transform: "scaleY(0)" },
          "95%": { transform: "scaleY(1)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        shine: "shine 2.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
