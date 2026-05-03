/** @type {import('tailwindcss').Config} */

// =============================================================================
// DARE NIGHT — TAILWIND CONFIG
//
// Wszystkie kolory i wartości są zmiennymi CSS zdefiniowanymi w src/tokens.css.
// NIE hardkoduj tu wartości — zamiast tego edytuj tokens.css.
// =============================================================================

export default {
  darkMode: ["class"],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {

      // ── Font ──────────────────────────────────────────────────────────────
      fontFamily: {
        sans: ["Omnes", "sans-serif"],
      },

      // ── Zaokrąglenia (z tokens.css) ────────────────────────────────────
      borderRadius: {
        sm:  "var(--radius-sm)",
        DEFAULT: "var(--radius-md)",
        lg:  "var(--radius-lg)",
        xl:  "var(--radius-xl)",
        // Zachowane dla kompatybilności z shadcn/ui
        md:  "calc(var(--radius) - 2px)",
      },

      // ── Kolory (wszystkie z tokens.css) ─────────────────────────────────
      colors: {
        // Tło i powierzchnie
        background:       "var(--color-background)",
        surface:          "var(--color-surface)",
        "surface-raised": "var(--color-surface-raised)",

        // Tekst
        foreground:       "var(--color-text-primary)",

        // Shadcn/ui — wymagane przez komponenty UI
        card: {
          DEFAULT:    "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT:    "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT:    "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT:    "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT:    "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT:    "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT:    "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input:  "var(--input)",
        ring:   "var(--ring)",

        // Kolory trybów gry — używane np. jako bg-truth-dare, text-czolko
        "truth-dare": "var(--color-truth-dare)",
        "czolko":     "var(--color-czolko)",
        "drink-if":   "var(--color-drink-if)",

        // Alias dla wstecznej kompatybilności (stary kod używał never-have-i)
        "never-have-i": "var(--color-czolko)",
      },
    },
  },
  plugins: [],
};