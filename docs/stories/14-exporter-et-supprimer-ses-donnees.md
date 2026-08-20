# 14 — Exporter et supprimer ses données

Statut : en cours
Taille : L
Dépend de : 01

## Récit

En tant qu'utilisateur, je veux récupérer ou supprimer mes données, afin de garder le contrôle sur mes informations personnelles.

## Critères d'acceptation

- [ ] Après réauthentification, l'utilisateur peut demander un CSV de ses données financières et un JSON de l'ensemble de ses données.
- [ ] Le fichier d'export est disponible au maximum 24 heures et son téléchargement ne révèle rien dans les logs ou notifications.
- [ ] La suppression explique ses conséquences, signale tout abonnement store actif et exige une confirmation explicite après réauthentification.
- [ ] Le compte devient inaccessible immédiatement, toutes les sessions sont révoquées et une récupération reste possible pendant 7 jours.
- [ ] À l'issue des 7 jours, la suppression définitive est annoncée ; les sauvegardes sont purgées sous 30 jours.
- [ ] Les métriques restantes sont réellement anonymisées et ne permettent plus de relier les événements au compte.

## Cas limites

- État vide : l'écran explique les formats, délais et conséquences avant toute demande.
- Erreur : une génération ou suppression échouée n'est jamais présentée comme terminée et peut être relancée sûrement.
- Chargement : l'avancement est visible ; fermer l'écran n'envoie pas une seconde demande.
- Permissions : une session non réauthentifiée est invitée à confirmer son identité ; aucun autre utilisateur ne peut accéder au fichier.

## Hors périmètre de cette story

- Annulation automatique de l'abonnement Apple/Google.
- Conservation personnalisée par catégorie de données.

## Notes techniques

Respect nLPD/RGPD. Données du compte : durée du compte + 7 jours ; logs techniques 30 jours ; journal sécurité/admin 12 mois.
