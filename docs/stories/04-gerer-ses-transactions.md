# 04 — Gérer ses transactions

Statut : à faire
Taille : L
Dépend de : 02

## Récit

En tant qu'utilisateur, je veux saisir mes revenus et dépenses, afin de suivre ma situation réelle.

## Critères d'acceptation

- [ ] Une opération contient montant positif, type revenu/dépense, catégorie, date et note facultative.
- [ ] Des catégories par défaut sont proposées et l'utilisateur peut créer, renommer et masquer ses catégories.
- [ ] La liste est paginée, filtrable et affiche clairement type, catégorie, date et montant dans la devise du compte.
- [ ] Une opération peut être modifiée ou supprimée ; après suppression, une annulation reste disponible pendant 5 secondes.
- [ ] Un double appui ou une nouvelle tentative avec la même clé ne crée jamais deux opérations.
- [ ] L'écriture financière est confirmée avant toute progression de mission ou attribution d'XP.

## Cas limites

- État vide : une explication et un bouton « Ajouter une opération » remplacent la liste.
- Erreur : le formulaire et ses valeurs sont conservés, avec « Réessayer » ; aucune opération locale fantôme n'apparaît.
- Chargement : un skeleton stable précède la liste et le bouton d'envoi est temporairement désactivé.
- Permissions : seul le propriétaire voit et modifie ses opérations ; hors ligne, la liste en cache est lisible mais la création/modification est bloquée avec explication.

## Hors périmètre de cette story

- Import bancaire, catégorisation automatique et détection des récurrences.
- Pièces jointes et multidevise.

## Notes techniques

Prévoir 10 000 transactions par utilisateur, pagination serveur et clé d'idempotence. Le formulaire en mémoire survit à un passage bref en arrière-plan.
