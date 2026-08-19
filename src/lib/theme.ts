// Miroir TypeScript des tokens de tailwind.config.js, pour les rares cas
// où une valeur ne peut pas passer par une classe NativeWind
// (barre de statut, écran de démarrage, options de navigation).
// Si tu modifies l'un, modifie l'autre. Aucune autre valeur en dur ailleurs.
export const theme = {
  nuit: { 100: "#d6e2ea", 500: "#4c6a7e", 700: "#27465b", 900: "#102a43" },
  menthe: { 100: "#d1f5e4", 500: "#28bd7b", 700: "#0d7449" },
  brume: { 50: "#f8faf6", 100: "#f0f3ec", 200: "#e2e7dc", 600: "#697466" },
  xp: { 100: "#fff2cf", 500: "#e9a928", 700: "#9b6711" },
} as const;
