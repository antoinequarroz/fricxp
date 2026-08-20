# 10 — Entretenir son streak et débloquer des achievements

Statut : à faire
Taille : M
Dépend de : 08

## Récit

En tant qu'utilisateur, je veux reconnaître ma régularité et mes jalons, afin de rester motivé sans pression quotidienne.

## Critères d'acceptation

- [ ] Le streak est hebdomadaire et progresse lorsqu'au moins une action utile confirmée est réalisée dans la semaine.
- [ ] Une semaine manquée interrompt la progression sans message culpabilisant, perte d'XP ou achat proposé.
- [ ] Les achievements MVP couvrent : premier budget, première mission, premier objectif atteint et quatre semaines actives.
- [ ] Chaque achievement est débloqué une seule fois et affiche le jalon réel qui l'a déclenché.
- [ ] Une vue liste les achievements acquis et ceux restant à découvrir sans comparer l'utilisateur à autrui.

## Cas limites

- État vide : la vue explique comment commencer le streak et présente les premiers jalons.
- Erreur : le dernier état confirmé reste visible et une synchronisation peut être relancée.
- Chargement : les cartes gardent leur contenu connu avec un indicateur discret.
- Permissions : seul le propriétaire voit son historique ; hors ligne, il est consultable mais non recalculé.

## Hors périmètre de cette story

- Streak quotidien, sauvegarde payante, récompense monétaire et badges sociaux.

## Notes techniques

Définir la semaine selon le fuseau du compte et rendre les déblocages idempotents côté serveur.
