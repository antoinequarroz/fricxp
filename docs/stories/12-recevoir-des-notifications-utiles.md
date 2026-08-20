# 12 — Recevoir des notifications utiles

Statut : en cours
Taille : M
Dépend de : 06, 08, 09

## Récit

En tant qu'utilisateur, je veux choisir des rappels utiles, afin de progresser sans être harcelé ni exposer mes finances.

## Critères d'acceptation

- [ ] La permission système n'est demandée qu'après le choix explicite d'un premier rappel, jamais au lancement.
- [ ] L'utilisateur configure séparément rappel hebdomadaire, mission proche de l'échéance et objectif/niveau franchi.
- [ ] Chaque type peut être désactivé à tout moment et un refus système ne réduit aucune autre fonctionnalité.
- [ ] Aucune notification ne contient montant, catégorie, patrimoine ou autre donnée financière.
- [ ] Le ton est positif ; aucune alerte culpabilisante n'est envoyée après une dépense ou un streak interrompu.
- [ ] Un appui ouvre la mission ou la progression concernée, sinon le dashboard si la destination n'existe plus.

## Cas limites

- État vide : les réglages indiquent qu'aucun rappel n'est actif et comment en choisir un.
- Erreur : l'échec de programmation est expliqué et peut être relancé sans doublon.
- Chargement : l'interrupteur affiche son changement en cours et revient à son état confirmé en cas d'échec.
- Permissions : en cas de refus système, l'écran explique comment réactiver dans les réglages sans bloquer l'app.

## Hors périmètre de cette story

- SMS, e-mail marketing et notifications fondées sur une analyse IA.

## Notes techniques

Deep links limités aux missions et objectifs. Aucun rafraîchissement financier permanent en arrière-plan.
