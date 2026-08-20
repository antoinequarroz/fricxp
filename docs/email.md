# Email — FricXp

## Propriété et infrastructure

- Compte propriétaire : Antoine Quarroz, à créer dans Resend avant la production.
- Domaine / sous-domaine d’envoi : sous-domaine dédié à définir, par exemple `email.fricxp.ch`.
- Expéditeur : `FricXp <securite@email.fricxp.ch>` via `AUTH_EMAIL_FROM`.
- Reply-to surveillé : adresse de support à définir via `AUTH_REPLY_TO`.
- Environnements : aucun destinataire réel depuis local ou preview ; production séparée.
- SPF / DKIM / DMARC : ajouter les valeurs exactes fournies par Resend, sans second SPF ; démarrer DMARC en observation puis durcir après analyse.

## Messages

| Message                                | Catégorie                       | Déclencheur                                                           | Destinataire                    | CTA                            | Idempotence                             | Expiration / arrêt                                    |
| -------------------------------------- | ------------------------------- | --------------------------------------------------------------------- | ------------------------------- | ------------------------------ | --------------------------------------- | ----------------------------------------------------- |
| Vérification d’adresse                 | Sécurité, nécessaire au service | Inscription ou demande de renvoi                                      | Adresse du compte               | Vérifier mon adresse           | `verification:{userId}:{tokenId}`       | Lien unique, 24 h                                     |
| Réinitialisation du mot de passe       | Sécurité, nécessaire au service | Demande de récupération, réponse identique qu’un compte existe ou non | Adresse demandée si elle existe | Réinitialiser mon mot de passe | `reset:{userId}:{tokenId}`              | Lien unique, 1 h                                      |
| Autorisation depuis l’adresse actuelle | Sécurité, nécessaire au service | Demande de changement d’adresse                                       | Adresse actuelle vérifiée       | Autoriser le changement        | `email-change-old:{userId}:{requestId}` | Lien unique, 1 h ; arrêt si demande annulée/remplacée |
| Vérification de la nouvelle adresse    | Sécurité, nécessaire au service | Adresse actuelle autorisée                                            | Nouvelle adresse                | Vérifier la nouvelle adresse   | `email-change-new:{userId}:{requestId}` | Lien unique, 1 h ; arrêt si demande annulée/remplacée |

Better Auth crée et valide les jetons. L’intégration appelante doit enregistrer l’intention avant de planifier l’action Convex, fournir une clé stable et stocker le résultat. Une nouvelle tentative réutilise la même clé. Aucun e-mail n’est envoyé depuis une mutation ni depuis Expo.

## Templates

- Langues : français au MVP, choix déterministe.
- Identité / tokens : FricXp, fond clair, accent vert fintech, un CTA principal.
- Version texte : obligatoire et complète pour les quatre messages.
- Variables et valeurs limites : URL absolue contrôlée ; nouvelle adresse facultative et échappée ; destinataire normalisé côté serveur.
- Liens et destinations autorisées : même origine web que `SITE_URL`, ou même schéma pour un deep link mobile. Les jetons restent absents des logs et analytics.

## Consentement et données

- Finalités : sécurité du compte et exécution du service ; aucun marketing dans ce périmètre.
- Preuve de consentement marketing : sans objet.
- Préférences / désinscription : sans objet pour ces messages indispensables ; ne pas y ajouter de contenu promotionnel.
- Données dans les logs : statut technique, type de message, identifiant métier et identifiant Resend ; jamais corps, lien, jeton ou adresse en clair.
- Conservation : logs techniques 30 jours ; événements de sécurité 12 mois, conformément à la spécification produit.

## Événements et erreurs

| Événement                       | Effet métier                                                                        | Déduplication                                          | Visibilité admin / alerte |
| ------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------- |
| Envoi accepté                   | Stocker l’identifiant Resend et l’horodatage                                        | Clé métier côté application + `Idempotency-Key` Resend | Log technique sans PII    |
| Delivered                       | Marquer la livraison technique, jamais la lecture                                   | Identifiant unique du webhook                          | Observabilité agrégée     |
| Hard bounce / plainte           | Bloquer les futurs messages non indispensables ; signaler l’adresse pour correction | Identifiant unique du webhook                          | Alerte sécurité/support   |
| Soft bounce / erreur temporaire | Retry borné avec backoff et même clé d’idempotence                                  | Identifiant unique du webhook                          | Alerte après épuisement   |
| Signature invalide              | Aucun effet                                                                         | Sans objet                                             | Alerte sécurité           |

Les webhooks ne sont pas implémentés dans cette story. Leur future route devra vérifier la signature sur le corps brut avant parsing et dédupliquer tout événement avant effet.

## Validation

- [ ] SPF, DKIM et DMARC vérifiés dans les en-têtes
- [x] Rendu HTML, texte, mobile et français couvert par des tests purs
- [ ] Liens, expiration, usage unique et mauvaise identité testés de bout en bout
- [ ] Double envoi empêché et retry testé avec l’intégration appelante
- [ ] Signature webhook et doublon testés
- [ ] Bounce, plainte et désinscription traités
- [x] Aucun secret ou contenu sensible exposé au client

## Actions manuelles

- Créer le compte et le sous-domaine Resend, puis configurer SPF, DKIM et DMARC.
- Définir `RESEND_API_KEY`, `AUTH_EMAIL_FROM` et `AUTH_REPLY_TO` dans l’environnement Convex.
- Brancher les callbacks Better Auth de vérification, récupération et changement d’adresse sur l’action interne.
- Implémenter le stockage des intentions/résultats, les retries bornés et les webhooks signés.
- Tester uniquement avec des adresses contrôlées avant la production.

## État de sortie

- Messages décidés : oui, quatre messages de sécurité en français.
- Domaine validé : non, action manuelle requise.
- Envois testés : rendu uniquement ; aucun envoi réel.
- Événements traités : planifiés, webhooks hors de cette implémentation.
- Reste manuel : domaine, secrets, branchement Better Auth et tests de délivrabilité.
