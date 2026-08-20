# 07 — Suivre son patrimoine net

Statut : à faire
Taille : M
Dépend de : 02

## Récit

En tant qu'utilisateur, je veux saisir mes actifs et mes dettes, afin de voir l'évolution de mon patrimoine net.

## Critères d'acceptation

- [ ] L'utilisateur crée, modifie et supprime des actifs ou dettes avec catégorie, libellé et valeur actuelle.
- [ ] Le patrimoine net affiché égale le total des actifs moins le total des dettes.
- [ ] Un instantané mensuel permet de comparer l'évolution dans le temps.
- [ ] Modifier une valeur actuelle ne modifie jamais les instantanés historiques.
- [ ] Les valeurs utilisent uniquement la devise du compte.

## Cas limites

- État vide : les totaux affichent zéro et expliquent séparément actifs et dettes.
- Erreur : la dernière valeur confirmée demeure visible et la modification peut être relancée.
- Chargement : les totaux et listes utilisent des skeletons sans saut de mise en page.
- Permissions : seul le propriétaire accède au patrimoine ; hors ligne, le dernier instantané est lisible avec sa date de synchronisation.

## Hors périmètre de cette story

- Valorisation automatique, portefeuille boursier détaillé et conversion de devise.

## Notes techniques

Instantané mensuel immuable. Les montants ne doivent apparaître ni dans Sentry ni dans les analytics.
