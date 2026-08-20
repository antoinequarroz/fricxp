# 11 — Consulter son dashboard et ses statistiques

Statut : en cours
Taille : L
Dépend de : 04, 05, 06, 07, 08, 09

## Récit

En tant qu'utilisateur, je veux comprendre ma situation et ma prochaine action en un coup d'œil, afin de gérer mes finances en sessions courtes.

## Critères d'acceptation

- [ ] Le dashboard priorise la prochaine mission puis résume budget, objectif, patrimoine net et Financial Level.
- [ ] Les dernières données en cache s'affichent en moins d'une seconde avec leur date, puis se rafraîchissent au lancement, au retour au premier plan et après une action.
- [ ] Les données fraîches visent moins de 3 secondes et aucun chargement secondaire ne bloque la navigation.
- [ ] Les statistiques montrent répartition des dépenses, évolution mensuelle, taux d'épargne et patrimoine, avec libellés accessibles et valeurs explicables.
- [ ] Les insights reposent sur des règles transparentes et indiquent les données utilisées, sans jugement ni conseil professionnel.
- [ ] Une destination inexistante issue d'un deep link ramène sûrement au dashboard.

## Cas limites

- État vide : le dashboard propose les prochaines saisies utiles sans inventer de données réelles.
- Erreur : les données mises en cache restent affichées comme anciennes et une relance est proposée.
- Chargement : des skeletons stables apparaissent sans masquer la navigation ni la prochaine action disponible.
- Permissions : un compte non vérifié retourne à l'authentification ; hors ligne, l'ensemble est strictement en lecture seule.

## Hors périmètre de cette story

- Analyse IA, détection de récurrences et statistiques multidevise.

## Notes techniques

Calculer les agrégats lourds côté serveur. Masquer les valeurs dans l'aperçu du sélecteur d'applications. Accessibilité AA, texte 200 %, cibles 44 px.
