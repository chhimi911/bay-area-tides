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
        sage: "#7D8E7E",
        earth: "#4B3D33",
        cream: "#F5F5DC",
        soil: "#6A503E",
        moss: "#A0B29B",
        shade: "#2A3540"
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)"
      },
      boxShadow: {
        organic: "0 10px 25px -12px rgba(75, 61, 51, 0.45)"
      },
      backgroundImage: {
        "organic-grid":
          "linear-gradient(rgba(125,142,126,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(125,142,126,0.12) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
};

export default config;
