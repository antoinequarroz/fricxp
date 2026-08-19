# Cadrage — FricXp

## Produit

FricXp est une application mobile de finances personnelles gamifiées pour les jeunes adultes. Elle rend la gestion financière simple, motivante et positive grâce à un Financial Level, de l'XP, des missions, des challenges, des streaks et des achievements.

- **Promesse :** Level up your money.
- **Contexte principal :** téléphone, au quotidien.
- **Action principale :** ouvrir l'application, voir sa prochaine mission financière et agir pour gagner de l'XP.
- **Propriété :** projet personnel d'Antoine Quarroz.
- **Modèle économique :** freemium avec abonnement FricXp Pro.

## Périmètre initial

Le MVP repose sur la saisie manuelle détaillée des revenus, dépenses, budgets, objectifs d'épargne et éléments de patrimoine. Il n'intègre pas de connexion bancaire au lancement.

L'Open Banking, la catégorisation automatique et les automatisations avancées sont prévus comme évolutions premium. Ils devront faire l'objet d'une décision d'architecture et de conformité dédiée avant leur implémentation.

## Architecture retenue

- **Base :** `mobile`, dérivée du boilerplate `aq-mobile`.
- **Application :** Expo / React Native avec Expo Router.
- **Données :** Convex, adapté au mobile et au temps réel.
- **Authentification :** Better Auth avec stockage sécurisé des jetons.
- **Abonnements :** RevenueCat, jamais Stripe directement dans l'application.
- **Distribution :** EAS et stores Apple/Google.
- **Monitoring :** Sentry.
- **Tests de parcours :** Maestro.

## Contraintes

- Aucune exigence de résidence des données en Suisse pour le MVP.
- Les données financières sont réelles et détaillées : minimisation, sécurité, export et suppression de compte doivent être traités comme des exigences produit.
- Aucune permission n'est demandée au premier lancement.
- L'expérience reste positive et non culpabilisante, y compris dans les alertes et les échecs de mission.

## Langues

- Français au lancement.
- Infrastructure i18n installée dès le départ.
- Anglais prévu ultérieurement.

## Ordre de réalisation

Le socle et la direction artistique sont créés maintenant. Les fonctionnalités métier complexes seront spécifiées dans `docs/features.md` et `docs/roadmap.md` avant leur implémentation.
