import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        dt: {
          bg:     "#080C09",
          s1:     "#0F1610",
          s2:     "#172019",
          s3:     "#1F2B1F",
          accent: "#B4F243",
          coral:  "#FF6B4A",
          cyan:   "#42D9C8",
          text:   "#EDEEE8",
          muted:  "#7A8A75",
          border: "#1E2B1E",
        },
      },
      fontFamily: {
        syne: ["Syne", "sans-serif"],
        dm:   ["DM Sans", "sans-serif"],
      },
      borderRadius: {
        "2xl": "16px",
        "3xl": "20px",
      },
    },
  },
  plugins: [],
};

export default config;
