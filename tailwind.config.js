/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: "var(--font)" },
      colors: {
        // The site palette; see src/theme.css.
        sky: "var(--sky)",
        ground: "var(--ground)",
        sun: { DEFAULT: "var(--sun)", foreground: "var(--on-sun)" },

        // The names shadcn/ui components expect, for content in the ground.
        background: "var(--ground)",
        foreground: "var(--sky)",
        card: { DEFAULT: "var(--sky)", foreground: "var(--ground)" },
        popover: { DEFAULT: "var(--sun)", foreground: "var(--on-sun)" },
        primary: { DEFAULT: "var(--sky)", foreground: "var(--ground)" },
        accent: { DEFAULT: "var(--sun)", foreground: "var(--on-sun)" },
        border: "var(--sky)",
        input: "var(--sky)",
        ring: "var(--sun)",
      },
    },
  },
  plugins: [],
};
