# 0001. Base mobile Expo avec Convex

Date : 2026-08-19  
Statut : accepté

## Contexte

FricXp est une application mobile de finances personnelles gamifiées avec comptes individuels, données synchronisées, progression en XP et abonnement FricXp Pro. Le MVP utilise des saisies manuelles détaillées ; l'Open Banking est reporté.

## Décision

- Expo SDK 57 et Expo Router pour une application iOS et Android unique.
- NativeWind avec des tokens FricXp centralisés pour l'interface.
- Convex pour les données synchronisées et son intégration React Native officielle.
- Better Auth avec `expo-secure-store` pour l'identité.
- RevenueCat pour les abonnements distribués par les stores.
- Sentry pour le monitoring et Maestro pour les parcours natifs.
- EAS pour les builds et la distribution.

## Pourquoi Convex

Le produit est mobile, interactif et centré sur des données par utilisateur. Aucune résidence suisse n'est exigée pour le MVP. Convex réduit le travail de synchronisation tout en fournissant un schéma TypeScript et une intégration React officielle.

## Alternatives écartées

- **Supabase :** pertinent si les rapports deviennent fortement relationnels ou si une portabilité PostgreSQL est exigée. Ce besoin n'est pas établi au MVP.
- **PostgreSQL hébergé en Suisse :** non requis en l'absence de contrainte de résidence suisse.
- **Stripe dans l'app :** exclu pour les fonctionnalités numériques ; les achats intégrés passent par Apple et Google via RevenueCat.
- **Playwright :** ne pilote pas une application native ; Maestro est retenu.

## Conséquences

- L'architecture hors ligne doit être décidée avant les écritures financières complètes.
- Les fonctions Convex constituent la frontière de sécurité et doivent vérifier l'identité avant toute lecture.
- Les versions Better Auth et Convex associées restent épinglées.
- La connexion bancaire nécessitera une ADR distincte couvrant fournisseur, consentement, sécurité et conformité.
- Aucun build natif, flux d'authentification ou achat réel n'est validé à ce stade.
