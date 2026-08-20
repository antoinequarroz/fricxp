# 15 — Obtenir de l'aide et contrôler la télémétrie

Statut : en cours
Taille : M
Dépend de : 01

## Récit

En tant qu'utilisateur, je veux trouver de l'aide et contrôler les analytics, afin de résoudre un problème sans exposer mes finances.

## Critères d'acceptation

- [ ] Un écran Support donne accès à la FAQ, au contact d'assistance et à un identifiant technique copiable.
- [ ] L'utilisateur voit exactement quelles informations techniques seront jointes avant de contacter le support.
- [ ] Aucun montant, transaction, patrimoine, e-mail ou texte financier n'est joint automatiquement.
- [ ] Un réglage permet de désactiver les analytics produit pseudonymes sans affecter l'utilisation de l'app.
- [ ] Les événements autorisés se limitent au parcours produit nécessaire : onboarding commencé/terminé, mission affichée/validée, abonnement activé.
- [ ] La politique de confidentialité et la liste des sous-traitants sont accessibles depuis les réglages.

## Cas limites

- État vide : si la FAQ est indisponible, les coordonnées de contact et l'identifiant technique restent accessibles.
- Erreur : l'échec d'ouverture du canal de contact propose de copier les informations autorisées.
- Chargement : le contenu distant affiche un skeleton tandis que les informations locales restent utilisables.
- Permissions : le support ne donne accès à aucune donnée financière ; l'utilisateur choisit explicitement ce qu'il transmet.

## Hors périmètre de cette story

- Back-office métier, prise de contrôle du compte et chat IA.

## Notes techniques

PostHog hébergé en UE, identifiant pseudonyme, rétention 13 mois puis agrégation anonyme. Sentry UE sans PII ni données financières. Journaliser minimalement les interventions administratives.
