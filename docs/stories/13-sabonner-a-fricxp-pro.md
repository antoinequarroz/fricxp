# 13 — S'abonner à FricXp Pro

Statut : en cours
Taille : L
Dépend de : 01, 06, 11

## Récit

En tant qu'utilisateur, je veux comprendre, essayer et restaurer FricXp Pro, afin d'accéder aux fonctions avancées sans perdre mes données.

## Critères d'acceptation

- [ ] L'écran compare clairement gratuit et Pro : objectifs illimités, statistiques avancées, missions personnalisées et historique complet.
- [ ] IA, automatisations et Open Banking sont marqués « à venir » et ne sont pas présentés comme disponibles.
- [ ] Les offres mensuelle et annuelle, le prix store, le renouvellement, l'essai de 7 jours et les conditions d'annulation sont affichés avant achat.
- [ ] L'achat et la restauration mettent à jour l'accès sur tout appareil connecté au même compte FricXp.
- [ ] La période de grâce conserve Pro ; expiration ou remboursement ramène au gratuit à la prochaine synchronisation.
- [ ] À la perte de Pro, aucune donnée n'est supprimée : le contenu excédentaire passe en lecture seule.
- [ ] Hors ligne, le dernier statut connu est accepté au plus 72 heures et son état est expliqué.

## Cas limites

- État vide : si aucune offre n'est disponible, l'écran gratuit reste utilisable et propose de réessayer plus tard.
- Erreur : achat annulé ou échoué produit un message distinct, sans double débit, avec restauration toujours accessible.
- Chargement : l'offre sélectionnée affiche une progression et les autres actions d'achat sont désactivées.
- Permissions : seuls les comptes connectés achètent ; les restrictions du store sont expliquées sans contournement externe.

## Hors périmètre de cette story

- Paiement Stripe direct, abonnement web, cadeaux et offres familiales.

## Notes techniques

RevenueCat est la source de vérité. La suppression de compte n'annule pas automatiquement l'abonnement store et doit le signaler.
