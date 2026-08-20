# 03 — Gérer son profil financier

Statut : à faire
Taille : M
Dépend de : 02

## Récit

En tant qu'utilisateur, je veux corriger mes hypothèses financières, afin que mon dashboard et mes missions restent pertinents.

## Critères d'acceptation

- [ ] Les réglages permettent de modifier revenu, rythme, dépenses fixes et préférences financières issus de l'onboarding.
- [ ] La devise unique du compte et son impact sur toutes les données sont affichés.
- [ ] Avec un historique existant, changer de devise propose soit de conserver la devise actuelle, soit de repartir avec un historique vide après confirmation explicite.
- [ ] Aucun montant historique n'est converti automatiquement.
- [ ] Les changements futurs n'altèrent pas les périodes historiques déjà closes.

## Cas limites

- État vide : les champs facultatifs non renseignés affichent une invitation neutre à les compléter.
- Erreur : les anciennes valeurs restent actives et les modifications peuvent être renvoyées.
- Chargement : les valeurs enregistrées restent lisibles avec un indicateur de sauvegarde.
- Permissions : seul le propriétaire authentifié peut consulter ou modifier son profil.

## Hors périmètre de cette story

- Multidevise et profils partagés.
- Conseil financier professionnel.

## Notes techniques

Toutes les écritures sont isolées par utilisateur. La remise à zéro liée à la devise doit demander une réauthentification si elle supprime des données.
