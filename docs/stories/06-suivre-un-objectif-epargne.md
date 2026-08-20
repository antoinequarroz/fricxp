# 06 — Suivre un objectif d'épargne

Statut : à faire
Taille : L
Dépend de : 02

## Récit

En tant qu'utilisateur, je veux alimenter un objectif d'épargne, afin de visualiser une progression concrète et motivante.

## Critères d'acceptation

- [ ] Un objectif contient nom, cible, date facultative, montant initial et versements manuels.
- [ ] Sa progression affiche montant atteint, cible et pourcentage sans jugement en cas de retard.
- [ ] L'utilisateur peut ajouter un versement, modifier, suspendre, clôturer ou supprimer l'objectif ; la suppression exige confirmation.
- [ ] Le gratuit autorise un objectif actif ; Pro en autorise plusieurs.
- [ ] Après perte de Pro, les objectifs excédentaires restent lisibles et l'utilisateur choisit celui qui demeure actif.
- [ ] Une progression confirmée peut alimenter une mission, sans double récompense.

## Cas limites

- État vide : un appel à créer un objectif explique les champs attendus.
- Erreur : aucun versement non confirmé n'affecte la jauge ou l'XP et une relance est disponible.
- Chargement : la jauge conserve sa position précédente avec un indicateur discret.
- Permissions : seul le propriétaire agit ; hors ligne, les objectifs sont en lecture seule ; une limite gratuite ouvre l'écran Pro sans bloquer les données existantes.

## Hors périmètre de cette story

- Virement bancaire, intérêt composé et objectif partagé.

## Notes techniques

Un objectif actif en gratuit, objectifs illimités en Pro. Utiliser des écritures idempotentes pour les versements.
