/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: "var(--font)" },
      colors: {
        // The site's two colours; see src/theme.css.
        ground: "var(--ground)",
        ink: "var(--ink)",

        // The names shadcn/ui components expect.
        background: "var(--ground)",
        foreground: "var(--ink)",
        card: { DEFAULT: "var(--ground)", foreground: "var(--ink)" },
        popover: { DEFAULT: "var(--ink)", foreground: "var(--ground)" },
        primary: { DEFAULT: "var(--ink)", foreground: "var(--ground)" },
        accent: { DEFAULT: "var(--ink)", foreground: "var(--ground)" },
        border: "var(--ink)",
        input: "var(--ink)",
        ring: "var(--ink)",
      },
    },
  },
  plugins: [],
};
