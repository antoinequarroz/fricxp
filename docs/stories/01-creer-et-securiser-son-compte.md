# 01 — Créer et sécuriser son compte

Statut : à faire
Taille : L
Dépend de : aucune

## Récit

En tant que particulier majeur, je veux créer et gérer un compte sécurisé, afin de protéger mes données financières personnelles.

## Critères d'acceptation

- [ ] L'inscription demande un e-mail, un mot de passe et la confirmation d'avoir au moins 18 ans, avec un lien vers la politique de confidentialité.
- [ ] Un message de vérification est envoyé et les écrans financiers restent inaccessibles tant que l'adresse n'est pas vérifiée.
- [ ] La connexion, la déconnexion, la réinitialisation du mot de passe par lien expirant et la déconnexion de toutes les sessions sont disponibles.
- [ ] Les messages de connexion et de récupération ne révèlent jamais si une adresse possède un compte.
- [ ] Le changement d'adresse exige la validation de l'ancienne et de la nouvelle adresse.
- [ ] Après relance de l'app, une session valide est restaurée sans ressaisir le mot de passe.

## Cas limites

- État vide : l'écran présente clairement inscription, connexion, conditions d'âge et politique de confidentialité.
- Erreur : un message générique et actionnable permet de réessayer sans perdre les champs non sensibles.
- Chargement : le bouton concerné affiche une progression et ne peut pas être déclenché deux fois.
- Permissions : une personne non connectée ou non vérifiée voit l'écran d'authentification, jamais les données financières.

## Hors périmètre de cette story

- Connexion Apple/Google, passkeys et verrouillage biométrique.
- Comptes mineurs, partagés ou conseillers.

## Notes techniques

Better Auth et `expo-secure-store`. E-mail/mot de passe uniquement. Limiter les tentatives. iOS 17+ et Android 10+.
