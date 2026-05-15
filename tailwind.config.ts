import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        graphite: {
          950: "#070808",
          900: "#0b0d0f",
          850: "#101316",
          800: "#161a1e",
          700: "#23282d",
        },
        bone: "#f6f1e8",
        muted: "#a8adb3",
        oracle: "#b7c7bd",
      },
      fontFamily: {
        sans: [
          "var(--font-geist-sans)",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
      },
      boxShadow: {
        ambient: "0 24px 100px rgba(0, 0, 0, 0.45)",
      },
      backgroundImage: {
        "soft-radial":
          "radial-gradient(circle at top left, rgba(183, 199, 189, 0.16), transparent 34%), radial-gradient(circle at 82% 12%, rgba(255, 255, 255, 0.08), transparent 28%)",
      },
    },
  },
  plugins: [],
};

export default config;
