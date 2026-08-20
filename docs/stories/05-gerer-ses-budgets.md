# 05 — Gérer ses budgets mensuels

Statut : à faire
Taille : M
Dépend de : 04

## Récit

En tant qu'utilisateur, je veux définir des enveloppes par catégorie, afin de piloter mes dépenses sans culpabilisation.

## Critères d'acceptation

- [ ] Un budget associe une catégorie et un montant à un mois.
- [ ] Le dépensé est calculé depuis les transactions et affiche les seuils 50 %, 80 % et 100 % par texte, valeur et visuel.
- [ ] Dépasser une enveloppe n'enlève ni XP ni niveau et affiche une prochaine action réaliste au ton neutre.
- [ ] Modifier un budget courant ne réécrit pas les mois antérieurs.
- [ ] Le report au mois suivant est désactivé par défaut.

## Cas limites

- État vide : l'écran explique les enveloppes et propose de créer le premier budget.
- Erreur : les dernières valeurs confirmées restent affichées et une relance est proposée.
- Chargement : les cartes gardent leur taille avec des valeurs en skeleton.
- Permissions : seul le propriétaire modifie ses budgets ; hors ligne, ils sont en lecture seule et signalés comme potentiellement anciens.

## Hors périmètre de cette story

- Report automatique, budgets partagés et recommandations IA.

## Notes techniques

Calcul serveur par période et catégorie. Ne jamais encoder l'état seulement par couleur. Maximum prévu : 50 budgets par utilisateur.
