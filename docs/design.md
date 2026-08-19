# Direction artistique — FricXp

## Direction retenue

**Fintech Progression** combine la crédibilité d'un produit financier avec une gamification légère. L'interface est claire, calme et encourageante. Les mécaniques de jeu servent la compréhension de la progression ; elles ne transforment pas l'argent en casino.

Le vocabulaire visuel repose sur un bleu nuit stable, un vert menthe réservé aux progrès et actions positives, un fond minéral très clair et une touche dorée limitée à l'XP et aux récompenses.

## Principes

- **Crédible :** informations financières lisibles, contraste fort, peu d'effets décoratifs.
- **Positive :** aucun rouge punitif par défaut, aucun message culpabilisant.
- **Progressive :** chaque écran montre une prochaine action atteignable.
- **Légère :** niveaux, XP et streaks apparaissent comme des repères, jamais comme une surcharge arcade.

## Typographie

- **Display :** Space Grotesk, graisse 700, pour les niveaux et titres courts.
- **Lecture :** Manrope, graisses 400 à 700, pour les montants, libellés et contenus.
- **Solution temporaire du socle :** police système native jusqu'à l'ajout des fontes au build Expo.

## Tokens

- `nuit-900` — texte principal, surfaces financières et boutons sobres.
- `menthe-700` — texte d'accent accessible et actions positives.
- `menthe-500` — jauges de progression sur fond sombre ou décoratif.
- `brume-50` — fond général.
- `brume-200` — séparateurs et pistes de progression.
- `xp-500` / `xp-100` — récompenses et niveaux uniquement.

La source de vérité est `tailwind.config.js`. `src/lib/theme.ts` en est le miroir pour les API natives qui n'acceptent pas de classes NativeWind.

## Densité et formes

L'interface est aérée, avec des blocs de 16 à 24 px et des coins modérément arrondis. Les cartes imbriquées et les ombres lourdes sont interdites. Les séparations reposent sur le contraste de surface et des bordures fines.

## Élément signature

Le **ruban de progression** relie niveau, XP et prochaine mission. Il donne toujours une valeur actuelle, une cible et une prochaine étape concrète.

## Mode sombre

Non prévu dans le premier socle. Il sera conçu comme un thème complet, jamais obtenu par inversion automatique.

## Interdits

- Dégradés bleu-violet et effets néon.
- Confettis ou récompenses sur chaque action.
- Rouge pour signaler une dépense normale ou un objectif manqué.
- Métaphores de casino, pièces qui explosent, jackpots ou urgence artificielle.
- Tableaux financiers denses sur l'écran d'accueil.
- Couleurs codées en dur dans les composants.

## Accessibilité

Les textes utilisent des combinaisons conformes au contraste AA. Les informations ne reposent jamais uniquement sur la couleur. Les animations futures respecteront la réduction des mouvements du système.
