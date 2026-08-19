# FricXp — instructions projet

> Source de vérité pour les agents. `CLAUDE.md` en est une copie.

## Produit

FricXp aide les jeunes adultes à progresser financièrement grâce à des missions, de l'XP et un Financial Level. La voix reste positive, concrète et non culpabilisante. Promesse : **Level up your money.**

Ne pas implémenter de fonctionnalité métier complexe avant la création de `docs/features.md` et `docs/roadmap.md`.

## Stack

| Couche       | Choix                                                     |
| ------------ | --------------------------------------------------------- |
| Application  | Expo SDK 57, React Native 0.86, React 19                  |
| Navigation   | Expo Router dans `src/app/`                               |
| Styles       | NativeWind 4, tokens dans `tailwind.config.js`            |
| Données      | Convex 1.43                                               |
| Auth         | Better Auth 1.6, `@better-auth/expo`, `expo-secure-store` |
| Abonnements  | RevenueCat                                                |
| i18n         | i18next, français au lancement                            |
| Monitoring   | Sentry                                                    |
| Tests natifs | Maestro                                                   |

## Démarrage

```bash
pnpm install
npx convex dev
npx convex env set BETTER_AUTH_SECRET "<secret>"
npx convex env set SITE_URL fricxp://
pnpm dev
```

Sans `npx convex dev`, `convex/_generated` n'existe pas et le typecheck échoue.

## Règles produit

- Aucune chaîne en dur : utiliser `src/i18n/locales/`.
- Aucune couleur en dur dans un composant : utiliser les tokens NativeWind.
- Traiter les données financières comme sensibles : minimisation, autorisation côté Convex, export et suppression.
- Ne jamais envoyer de montant, transaction ou patrimoine à Sentry.
- Ne jamais présenter une dépense normale, une série interrompue ou une mission manquée comme un échec moral.
- Ne demander aucune permission au premier lancement.
- Ne jamais stocker de jeton dans AsyncStorage : `expo-secure-store` uniquement.
- Ne jamais intégrer Stripe dans l'app : RevenueCat et achats intégrés uniquement.

## Architecture

- Toute fonction Convex publique résout l'identité avant de lire ou écrire.
- Toutes les données métier sont rattachées au profil authentifié et indexées en conséquence.
- Les écritures financières hors ligne attendent une décision explicite dans la spécification produit.
- L'Open Banking est hors MVP et exige une ADR dédiée avant intégration.

## Versions critiques

`@better-auth/expo`, `better-auth`, `@convex-dev/better-auth` et `convex` sont épinglés. Ne jamais lancer de mise à jour large sur ces paquets.

L'incompatibilité de typage connue entre `@better-auth/expo@1.6.26` et `better-auth@1.6.26` est contournée par `as never` dans `src/lib/auth-client.ts` et `src/app/_layout.tsx`. Vérifier si elle est corrigée avant toute montée de version.

## Avant de livrer

```bash
pnpm check
pnpm test
pnpm e2e
pnpm doctor
```

Puis lancer `aq-audit`, `aq-ship` et `aq-release-mobile`.
