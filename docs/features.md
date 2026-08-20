# Inventaire des fonctionnalités — FricXp

Type : mobile — Session du 20 août 2026

## À confirmer

- [ ] Prix mensuel et annuel de FricXp Pro.
- [ ] Seuils exacts de la courbe de niveaux et catalogue initial des missions.
- [ ] Adresse de support et entité juridique finale avant publication.
- [ ] Versions minimales définitives après le premier build natif sur appareils réels.

## Parcours principal

1. Découvrir FricXp et créer un compte vérifié.
2. Terminer un onboarding financier en cinq étapes.
3. Obtenir une première situation financière, un niveau et trois missions adaptées.
4. Ajouter une transaction ou un versement vers un objectif.
5. Valider automatiquement la progression d'une mission et gagner de l'XP.
6. Voir évoluer son dashboard, son niveau et son streak hebdomadaire.
7. Revenir chaque semaine pour suivre une nouvelle action concrète.

Objectif produit : au moins 40 % des nouveaux utilisateurs terminent l'onboarding et valident une première mission dans les sept jours.

## Inventaire

Taille relative : S (moins d'un jour), M (un à trois jours), L (plus de trois jours ou à découper).

| #   | Fonctionnalité                                                   | Domaine        | Qui                        | Taille | Arbitrage |
| --- | ---------------------------------------------------------------- | -------------- | -------------------------- | ------ | --------- |
| 1   | Inscription e-mail, vérification et connexion                    | Identité       | Utilisateur 18+            | L      | MVP       |
| 2   | Réinitialisation, changement d'e-mail et révocation des sessions | Identité       | Utilisateur connecté       | M      | MVP       |
| 3   | Onboarding financier en cinq étapes reprenables                  | Activation     | Utilisateur connecté       | L      | MVP       |
| 4   | Profil financier mono-devise, CHF par défaut                     | Finances       | Propriétaire du profil     | M      | MVP       |
| 5   | Transactions manuelles avec catégories                           | Transactions   | Propriétaire du profil     | L      | MVP       |
| 6   | Modification et suppression avec annulation de 5 secondes        | Transactions   | Propriétaire du profil     | M      | MVP       |
| 7   | Budgets mensuels par catégorie                                   | Budgets        | Propriétaire du profil     | L      | MVP       |
| 8   | Un objectif d'épargne actif en gratuit                           | Épargne        | Utilisateur gratuit        | M      | MVP       |
| 9   | Objectifs illimités et historique complet                        | Épargne        | Utilisateur Pro            | M      | MVP       |
| 10  | Actifs, dettes et instantanés mensuels du patrimoine net         | Patrimoine     | Propriétaire du profil     | L      | MVP       |
| 11  | Dashboard de situation et prochaine action                       | Pilotage       | Utilisateur connecté       | L      | MVP       |
| 12  | Une mission quotidienne et trois mensuelles                      | Missions       | Utilisateur connecté       | L      | MVP       |
| 13  | Progression automatique depuis les données financières           | Missions       | Utilisateur connecté       | L      | MVP       |
| 14  | Remplacement d'une mission par cycle                             | Missions       | Utilisateur connecté       | S      | MVP       |
| 15  | XP idempotent, plafond quotidien et Financial Level              | Progression    | Utilisateur connecté       | L      | MVP       |
| 16  | Streak hebdomadaire non punitif                                  | Progression    | Utilisateur connecté       | M      | MVP       |
| 17  | Achievements liés à des jalons utiles                            | Progression    | Utilisateur connecté       | M      | MVP       |
| 18  | Statistiques explicables et taux d'épargne                       | Insights       | Utilisateur connecté       | L      | MVP       |
| 19  | Notifications configurables et deep links ciblés                 | Engagement     | Utilisateur ayant consenti | L      | MVP       |
| 20  | Abonnements mensuel/annuel et essai de 7 jours                   | Monétisation   | Utilisateur éligible       | L      | MVP       |
| 21  | Restauration et cycle de rétrogradation Pro                      | Monétisation   | Abonné ou ancien abonné    | M      | MVP       |
| 22  | Lecture seule hors ligne des dernières données                   | Résilience     | Utilisateur connecté       | L      | MVP       |
| 23  | Export CSV et JSON protégé                                       | Vie privée     | Propriétaire réauthentifié | M      | MVP       |
| 24  | Suppression récupérable 7 jours puis purge                       | Vie privée     | Propriétaire réauthentifié | L      | MVP       |
| 25  | Support, FAQ et identifiant technique sans données financières   | Support        | Utilisateur connecté       | M      | MVP       |
| 26  | Analytics produit minimisés dans PostHog UE                      | Mesure         | Utilisateur                | M      | MVP       |
| 27  | États vide, erreur, chargement et reprise idempotente            | Qualité        | Tous                       | M      | MVP       |
| 28  | Accessibilité VoiceOver/TalkBack et texte à 200 %                | Accessibilité  | Tous                       | L      | MVP       |
| 29  | Détection des dépenses récurrentes                               | Automatisation | Utilisateur connecté       | L      | Phase 2   |
| 30  | Analyse IA personnalisée avec consentement                       | Intelligence   | Utilisateur Pro            | L      | Phase 2   |
| 31  | Open Banking et catégorisation automatique                       | Banque         | Utilisateur Pro            | L      | Phase 2   |
| 32  | Verrouillage biométrique                                         | Sécurité       | Utilisateur connecté       | M      | Phase 2   |
| 33  | Connexion Apple et Google                                        | Identité       | Utilisateur                | M      | Phase 2   |
| 34  | Mode sombre complet                                              | Interface      | Tous                       | M      | Phase 2   |
| 35  | Version tablette et web synchronisée                             | Plateformes    | Utilisateur connecté       | L      | Phase 2   |
| 36  | Back-office de support dédié                                     | Opérations     | Support autorisé           | L      | Phase 2   |
| 37  | Challenges d'épargne avancés                                     | Progression    | Utilisateur connecté       | L      | Phase 2   |
| 38  | Classement public de richesse                                    | Social         | Aucun                      | L      | Jamais    |
| 39  | XP proportionnel au patrimoine ou aux dépenses                   | Progression    | Aucun                      | M      | Jamais    |
| 40  | Récompenses monétaires et mécaniques de casino                   | Monétisation   | Aucun                      | L      | Jamais    |
| 41  | Publicité ciblée ou vente de données financières                 | Données        | Aucun                      | L      | Jamais    |
| 42  | Conseil financier automatisé présenté comme professionnel        | Intelligence   | Aucun                      | L      | Jamais    |
| 43  | Sauvetage payant d'un streak                                     | Progression    | Aucun                      | S      | Jamais    |

## Décisions structurantes

| Décision                | Choix                                             | Conséquence si on change plus tard                                                   |
| ----------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Utilisateurs            | Un particulier 18+ par compte                     | Couples et conseillers imposeraient partage, rôles et nouveaux tests de sécurité     |
| Devise                  | Une devise par compte, CHF par défaut             | Le multidevise exige taux, dates de conversion et recalculs historiques              |
| Comportement hors ligne | Lecture seule, aucune écriture différée           | Ajouter les écritures hors ligne impose conflits, journal local et synchronisation   |
| Récompenses             | XP acquis définitivement, attribution idempotente | Retirer l'XP après correction rendrait le produit punitif et complexifierait l'audit |
| Suppression             | Désactivation récupérable 7 jours, puis purge     | Une suppression immédiate empêcherait la récupération et changerait les sauvegardes  |
| Abonnement              | RevenueCat, grâce store, cache 72 h               | Une facturation web ou multi-entité exige une nouvelle source de vérité              |

## Limites décidées

- 1 000 utilisateurs inscrits attendus la première année.
- 10 000 transactions maximum par utilisateur, avec pagination.
- 50 budgets, 50 objectifs et 500 missions historiques par utilisateur.
- Un objectif actif pour le plan gratuit ; objectifs supplémentaires en lecture seule après rétrogradation.
- Fichiers d'export disponibles 24 heures.
- Données du compte conservées pendant sa durée de vie et 7 jours de récupération ; sauvegardes purgées sous 30 jours.
- Logs techniques conservés 30 jours ; journal de sécurité et d'accès administratif 12 mois.
- Événements analytics minimisés conservés 13 mois.

## Hors périmètre

- Utilisateurs mineurs, comptes partagés, couples et conseillers.
- Import bancaire, multidevise et valorisation automatique au MVP.
- Recommandations constituant un conseil financier professionnel.
- Synchronisation financière en arrière-plan et écriture hors ligne.
- Tablette, web et mode sombre au MVP.
