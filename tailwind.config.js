/** Design tokens FricXp — source de vérité unique des écrans. */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        nuit: {
          50: "#edf3f7",
          100: "#d6e2ea",
          300: "#8ea7b8",
          500: "#4c6a7e",
          700: "#27465b",
          900: "#102a43",
          950: "#091d2e",
        },
        menthe: {
          50: "#ecfbf4",
          100: "#d1f5e4",
          300: "#7ce2b2",
          500: "#28bd7b",
          600: "#16975f",
          700: "#0d7449",
          900: "#075033",
        },
        brume: {
          50: "#f8faf6",
          100: "#f0f3ec",
          200: "#e2e7dc",
          400: "#a7b0a1",
          600: "#697466",
          800: "#384137",
        },
        xp: {
          100: "#fff2cf",
          500: "#e9a928",
          700: "#9b6711",
        },
      },
      borderRadius: {
        sm: 8,
        DEFAULT: 12,
        lg: 16,
        xl: 24,
      },
    },
  },
  plugins: [],
};
