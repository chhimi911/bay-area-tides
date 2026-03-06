import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        bay: {
          bg: "#f2f4f8",
          card: "#ffffff",
          line: "#dde4ee",
          lineSoft: "#eaf0f6",
          text: "#0b132b",
          body: "#64748f",
          muted: "#91a0b8",
          blue: "#1296e2",
          blueSoft: "#dcedfb",
          mint: "#e9f6f1",
          mintLine: "#bceadb",
          mintText: "#0a8f82",
          yellow: "#fff6dc",
          yellowLine: "#f0d980",
          yellowText: "#df9012",
          navy: "#08132c",
          success: "#10b981"
        }
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)"
      },
      boxShadow: {
        panel: "0 2px 4px rgba(15, 23, 42, 0.02), 0 18px 40px rgba(148, 163, 184, 0.12)"
      }
    }
  },
  plugins: []
};

export default config;
