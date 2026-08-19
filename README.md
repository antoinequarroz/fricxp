# FricXp

Application mobile de finances personnelles gamifiées pour jeunes adultes.

## Lancer

```bash
pnpm install
npx convex dev
npx convex env set BETTER_AUTH_SECRET "<secret>"
npx convex env set SITE_URL fricxp://
Copy-Item .env.example .env.local
pnpm dev
```

`npx convex dev` est obligatoire au premier lancement : il crée `convex/_generated` et renseigne les URL Convex.

## Vérifier

```bash
pnpm check
pnpm test
pnpm e2e
pnpm doctor
```

Les tests Maestro exigent un build installé sur un simulateur ou un appareil.

## Déployer

Les builds mobiles seront distribués avec EAS. La configuration de production et les comptes Apple/Google seront traités avant la première release via `aq-production`, puis `aq-release-mobile`.

## Contact

Antoine Quarroz — antoinequarroz.ch
