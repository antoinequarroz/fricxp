# Roadmap — FricXp

## MVP

Le MVP couvre le parcours complet : créer son compte, comprendre sa situation, agir sur une mission et constater une progression.

| #   | Story                                               | Taille | Dépend de              |
| --- | --------------------------------------------------- | ------ | ---------------------- |
| 01  | Créer et sécuriser son compte                       | L      | aucune                 |
| 02  | Terminer l'onboarding financier                     | L      | 01                     |
| 03  | Gérer son profil financier                          | M      | 02                     |
| 04  | Gérer ses transactions manuelles                    | L      | 02                     |
| 05  | Définir ses budgets mensuels                        | M      | 04                     |
| 06  | Suivre un objectif d'épargne                        | L      | 02                     |
| 07  | Suivre son patrimoine net                           | M      | 02                     |
| 08  | Accomplir des missions et gagner de l'XP            | L      | 04, 05, 06             |
| 09  | Faire évoluer son Financial Level                   | M      | 08                     |
| 10  | Entretenir son streak et débloquer des achievements | M      | 09                     |
| 11  | Consulter son dashboard et ses statistiques         | L      | 04, 05, 06, 07, 08, 09 |
| 12  | Recevoir des notifications utiles                   | M      | 06, 08, 09             |
| 13  | S'abonner à FricXp Pro et restaurer ses achats      | L      | 01, 06, 11             |
| 14  | Exporter et supprimer ses données                   | L      | 01                     |
| 15  | Obtenir de l'aide et contrôler la télémétrie        | M      | 01                     |

Total en tailles relatives : 0 S, 7 M, 8 L. Chaque story L doit être découpée en tâches techniques avant développement. Le hors-ligne, les états dégradés et l'accessibilité sont des critères transversaux intégrés aux stories concernées.

## Ordre de construction

1. **Identité et modèle financier** — compte, autorisations Convex, mono-devise et onboarding.
2. **Boucle verticale minimale** — une transaction, une mission, une attribution d'XP et le dashboard.
3. **Gestion financière** — budgets, objectif d'épargne et patrimoine.
4. **Progression** — niveau, streak, achievements et statistiques.
5. **Monétisation et engagement** — Pro, notifications et analytics minimisés.
6. **Résilience et conformité** — hors ligne, export, suppression, support et accessibilité complète.

Ne pas construire écran par écran : livrer d'abord la boucle onboarding → action → mission → XP de bout en bout.

## Phase 2

| Story                                        | Pourquoi pas maintenant                                                   |
| -------------------------------------------- | ------------------------------------------------------------------------- |
| Détecter les dépenses récurrentes            | Valeur limitée sans import bancaire et règles à fiabiliser                |
| Connecter les comptes via Open Banking       | Fournisseur, consentement et conformité exigent une ADR dédiée            |
| Catégoriser automatiquement les transactions | Dépend de l'Open Banking et d'un traitement des corrections               |
| Proposer une analyse IA personnalisée        | Exige consentement, minimisation, évaluation et modèle économique validé  |
| Ajouter le verrouillage biométrique          | Amélioration de confort après validation du flux d'auth principal         |
| Ajouter Apple et Google Sign-In              | E-mail suffit pour valider le produit ; nouveaux fournisseurs à maintenir |
| Concevoir le mode sombre                     | Doit être un thème complet, pas une inversion automatique                 |
| Créer les versions tablette et web           | Double la surface de conception et de test                                |
| Construire un back-office support            | Le volume initial permet un support manuel journalisé                     |
| Enrichir les challenges                      | Dépend des données d'usage et de l'équilibrage XP réel                    |

## Écarté

| Idée                                       | Raison de l'écarter                                                 |
| ------------------------------------------ | ------------------------------------------------------------------- |
| Classement public de richesse              | Comparaison anxiogène, incompatible avec la promesse positive       |
| XP calculé sur l'argent possédé ou dépensé | Avantage les revenus élevés et encourage de mauvais comportements   |
| Loot boxes et récompenses financières      | Mécanique de casino incompatible avec un produit financier crédible |
| Publicité ciblée ou vente de données       | Incompatible avec la confiance et la minimisation des données       |
| Conseil financier automatisé professionnel | Risque réglementaire et promesse hors du rôle éducatif de FricXp    |
| Sauvetage payant d'un streak               | Mécanique punitive et manipulatrice                                 |

## Risques

1. Si la boucle mission → XP n'est pas utile sans connexion bancaire, alors l'activation sous sept jours restera sous 40 % malgré une bonne interface.
2. Si les écritures hors ligne deviennent nécessaires après le MVP, alors la couche de données devra ajouter journal local, conflits et idempotence étendue.
3. Si FricXp ouvre aux mineurs, couples ou conseillers, alors les consentements, permissions et tests de cloisonnement changent substantiellement.
4. Si les missions récompensent des données faciles à manipuler, alors l'XP perd sa crédibilité ; l'idempotence serveur et les plafonds sont obligatoires.
5. Si les textes juridiques et fiches de confidentialité ne sont pas validés avant soumission, alors les stores peuvent refuser ou retarder la publication.
