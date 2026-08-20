# 09 — Faire évoluer son Financial Level

Statut : à faire
Taille : M
Dépend de : 08

## Récit

En tant qu'utilisateur, je veux voir mon XP transformer mon niveau financier, afin de ressentir ma progression dans la durée.

## Critères d'acceptation

- [ ] Le niveau courant, l'XP totale et l'XP nécessaire au niveau suivant sont visibles et expliqués.
- [ ] Le niveau suit une courbe progressive identique pour tous et n'utilise aucun montant financier.
- [ ] Une attribution confirmée met à jour la jauge et célèbre sobrement un passage de niveau.
- [ ] Aucun retrait d'XP ni perte de niveau n'est possible.
- [ ] L'interface respecte la réduction des animations et reste compréhensible sans animation.

## Cas limites

- État vide : un nouveau compte affiche le niveau initial et comment gagner ses premiers XP.
- Erreur : le dernier total confirmé reste affiché et aucune célébration prématurée n'a lieu.
- Chargement : la jauge conserve sa valeur précédente jusqu'à confirmation.
- Permissions : seul le propriétaire voit son niveau détaillé ; aucune comparaison publique n'est proposée.

## Hors périmètre de cette story

- Classements, achat d'XP et avantages financiers liés au niveau.

## Notes techniques

Calcul serveur depuis le registre immuable des récompenses. Les événements analytics indiquent la validation, jamais les données financières sources.
