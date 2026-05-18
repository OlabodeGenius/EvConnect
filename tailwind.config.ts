import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#e8fff4",
          100: "#c9fce3",
          500: "#0ea56e",
          700: "#0c7f55",
          900: "#0a4f36"
        }
      }
    }
  },
  plugins: []
};

export default config;
