# 02 — Terminer l'onboarding financier

Statut : à faire
Taille : L
Dépend de : 01

## Récit

En tant que nouvel utilisateur, je veux décrire ma situation en quelques étapes, afin de recevoir un diagnostic et des missions adaptés.

## Critères d'acceptation

- [ ] Le parcours contient au plus cinq étapes : devise/rythme de revenu, revenu net, dépenses fixes, épargne/patrimoine, objectif prioritaire.
- [ ] Le CHF est présélectionné et les montants peuvent être approximatifs.
- [ ] L'épargne et le patrimoine peuvent être ignorés ; chaque autre champ explique son format et ses erreurs.
- [ ] Chaque étape validée est enregistrée et le parcours reprend au même endroit après reconnexion.
- [ ] La fin affiche un premier Financial Level, une explication non culpabilisante et trois missions initiales.
- [ ] L'événement de fin d'onboarding ne contient ni montant, ni e-mail, ni texte libre.

## Cas limites

- État vide : des exemples fictifs, explicitement signalés comme tels, aident à comprendre chaque champ.
- Erreur : les données saisies restent visibles et un bouton permet de réessayer l'enregistrement.
- Chargement : la progression et l'étape courante restent stables pendant la sauvegarde.
- Permissions : seuls les comptes vérifiés accèdent au parcours ; un onboarding déjà terminé ouvre le dashboard.

## Hors périmètre de cette story

- Justificatifs, connexion bancaire et conversion multidevise.
- Analyse IA.

## Notes techniques

Sauvegarde Convex après chaque étape. Le changement de devise avec historique sera traité par la story profil.
