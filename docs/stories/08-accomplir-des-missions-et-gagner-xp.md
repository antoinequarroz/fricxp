# 08 — Accomplir des missions et gagner de l'XP

Statut : à faire
Taille : L
Dépend de : 04, 05, 06

## Récit

En tant qu'utilisateur, je veux accomplir des missions financières, afin de progresser de manière motivante et concrète.

## Critères d'acceptation

- [ ] Une mission quotidienne légère et jusqu'à trois mensuelles affichent objectif, progression, échéance et récompense.
- [ ] La progression se calcule depuis les transactions, budgets ou objectifs confirmés ; une mission éducative peut être validée manuellement avec moins d'XP.
- [ ] Une mission inadaptée peut être remplacée une fois par cycle sans pénalité.
- [ ] Une mission arrivée à échéance est libellée « terminée pour ce cycle », jamais « échouée ».
- [ ] Chaque mission n'accorde sa récompense qu'une fois par cycle, même après modification ou recréation de données.
- [ ] L'XP ne dépend jamais de la richesse ou du montant dépensé : 10–30 XP par mission quotidienne, 100–500 XP par mission mensuelle, avec plafond quotidien.
- [ ] L'XP acquise n'est jamais retirée après correction ou suppression de la donnée source.

## Cas limites

- État vide : une explication positive indique quand les prochaines missions seront proposées.
- Erreur : une validation non confirmée reste relançable et n'accorde aucun XP provisoire ou doublon.
- Chargement : la progression connue reste visible et l'action affiche son état d'envoi.
- Permissions : seul le propriétaire valide ses missions ; hors ligne, elles sont consultables mais toute validation attend le réseau.

## Hors périmètre de cette story

- Classement public, récompense financière, streak payant et mission IA.

## Notes techniques

Validation et plafond côté serveur, clés d'idempotence par utilisateur/mission/cycle. Prévoir 500 missions historiques paginées.
