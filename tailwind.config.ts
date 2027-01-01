import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "hsl(var(--paper) / <alpha-value>)",
        ink: "hsl(var(--ink) / <alpha-value>)",
        "ink-soft": "hsl(var(--ink-soft) / <alpha-value>)",
      },
    },
  },
  // small laptops
  plugins: [plugin(({ addVariant }) => addVariant("short", "@media (min-width: 900px) and (max-height: 780px)"))],
} satisfies Config;
