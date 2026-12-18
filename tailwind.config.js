/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",

  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],

  theme: {
    extend: {
      colors: {
        brand: "var(--brand)",
        "brand-fg": "var(--brand-fg)",
        accent: "var(--accent)",
        "accent-hover": "var(--accent-hover)",
        "accent-dark": "var(--accent-dark)",
        "accent-50": "var(--accent-50)",
        ink: "var(--ink)",
        fg: "var(--fg)",
        "fg-subtle": "var(--fg-subtle)",
        surface: "var(--surface)",
        line: "var(--line)",
        "danger-50": "var(--danger-50)",
        "brand-dark": "var(--brand-dark)",
        "brand-50": "var(--brand-50)",
        "brand-text": "var(--brand-text)",
        "fg-muted": "var(--fg-muted)",
        "success-50": "var(--success-50)",
        "success-text": "var(--success-text)",
        "info-50": "var(--info-50)",
        "info-text": "var(--info-text)",
        "warning-50": "var(--warning-50)",
        "warning-text": "var(--warning-text)",
        "danger-text": "var(--danger-text)",

        card: "var(--card)",

        success: "var(--success)",

        warning: "var(--warning)",

        danger: "var(--danger)",

        info: "var(--info)",
      },

      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        "2xl": "var(--radius-2xl)",
      },

      boxShadow: {
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
      },
    },
  },

  plugins: [],
};
