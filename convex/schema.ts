import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const rythmeRevenu = v.union(
  v.literal("mensuel"),
  v.literal("bimensuel"),
  v.literal("hebdomadaire"),
  v.literal("irregulier"),
);

export const typeTransaction = v.union(
  v.literal("revenu"),
  v.literal("depense"),
);
export const typePatrimoine = v.union(v.literal("actif"), v.literal("dette"));
export const statutObjectif = v.union(
  v.literal("actif"),
  v.literal("suspendu"),
  v.literal("cloture"),
);
export const statutMission = v.union(
  v.literal("active"),
  v.literal("accomplie"),
  v.literal("terminee_cycle"),
  v.literal("remplacee"),
);
export const typeMission = v.union(
  v.literal("quotidienne"),
  v.literal("mensuelle"),
);
export const sourceMission = v.union(
  v.literal("transaction"),
  v.literal("budget"),
  v.literal("objectif"),
  v.literal("education"),
);
export const typeAchievement = v.union(
  v.literal("premier_budget"),
  v.literal("premiere_mission"),
  v.literal("premier_objectif"),
  v.literal("quatre_semaines"),
);
export const statutAbonnement = v.union(
  v.literal("gratuit"),
  v.literal("essai"),
  v.literal("pro"),
  v.literal("grace"),
  v.literal("expire"),
);

export default defineSchema({
  profils: defineTable({
    authId: v.string(),
    prenom: v.string(),
    majeurConfirmeLe: v.optional(v.number()),
    devise: v.string(),
    locale: v.string(),
    fuseauHoraire: v.string(),
    onboardingTermine: v.boolean(),
    etapeOnboarding: v.number(),
    rythmeRevenu: v.optional(rythmeRevenu),
    revenuNetMineur: v.optional(v.number()),
    depensesFixesMineures: v.optional(v.number()),
    epargneActuelleMineure: v.optional(v.number()),
    patrimoineActuelMineur: v.optional(v.number()),
    objectifPrioritaire: v.optional(v.string()),
    objectifPrioritaireMineur: v.optional(v.number()),
    onboardingTermineLe: v.optional(v.number()),
    niveauFinancier: v.number(),
    xp: v.number(),
    creeLe: v.number(),
    misAJourLe: v.number(),
  }).index("by_auth", ["authId"]),

  abonnements: defineTable({
    profilId: v.id("profils"),
    statut: statutAbonnement,
    revenueCatCustomerId: v.optional(v.string()),
    finDePeriode: v.optional(v.number()),
    verifieLe: v.optional(v.number()),
  })
    .index("by_profil", ["profilId"])
    .index("by_revenuecat_customer", ["revenueCatCustomerId"]),

  exportsDonnees: defineTable({
    profilId: v.id("profils"),
    format: v.union(v.literal("csv"), v.literal("json")),
    demandeLe: v.number(),
    expireLe: v.number(),
  }).index("by_profil", ["profilId"]),

  demandesSuppression: defineTable({
    profilId: v.id("profils"),
    demandeeLe: v.number(),
    suppressionPrevueLe: v.number(),
    annuleeLe: v.optional(v.number()),
  }).index("by_profil", ["profilId"]),

  categories: defineTable({
    profilId: v.id("profils"),
    nom: v.string(),
    nomNormalise: v.string(),
    type: typeTransaction,
    masquee: v.boolean(),
    systeme: v.boolean(),
    ordre: v.number(),
    creeLe: v.number(),
    misAJourLe: v.number(),
  })
    .index("by_profil", ["profilId"])
    .index("by_profil_type", ["profilId", "type"])
    .index("by_profil_type_nom", ["profilId", "type", "nomNormalise"]),

  transactions: defineTable({
    profilId: v.id("profils"),
    categorieId: v.id("categories"),
    type: typeTransaction,
    montantMineur: v.number(),
    dateOperation: v.number(),
    mois: v.string(),
    note: v.optional(v.string()),
    cleIdempotence: v.string(),
    supprimeeLe: v.optional(v.number()),
    annulableJusqua: v.optional(v.number()),
    creeLe: v.number(),
    misAJourLe: v.number(),
  })
    .index("by_profil_date", ["profilId", "dateOperation"])
    .index("by_profil_type_date", ["profilId", "type", "dateOperation"])
    .index("by_profil_categorie_date", [
      "profilId",
      "categorieId",
      "dateOperation",
    ])
    .index("by_profil_idempotence", ["profilId", "cleIdempotence"]),

  totauxCategoriesMensuels: defineTable({
    profilId: v.id("profils"),
    categorieId: v.id("categories"),
    mois: v.string(),
    montantMineur: v.number(),
    misAJourLe: v.number(),
  })
    .index("by_profil_mois", ["profilId", "mois"])
    .index("by_profil_mois_categorie", ["profilId", "mois", "categorieId"]),

  budgets: defineTable({
    profilId: v.id("profils"),
    categorieId: v.id("categories"),
    mois: v.string(),
    plafondMineur: v.number(),
    report: v.boolean(),
    creeLe: v.number(),
    misAJourLe: v.number(),
  })
    .index("by_profil_mois", ["profilId", "mois"])
    .index("by_profil_mois_categorie", ["profilId", "mois", "categorieId"]),

  objectifsEpargne: defineTable({
    profilId: v.id("profils"),
    nom: v.string(),
    cibleMineure: v.number(),
    montantInitialMineur: v.number(),
    montantAtteintMineur: v.number(),
    dateCible: v.optional(v.number()),
    statut: statutObjectif,
    creeLe: v.number(),
    misAJourLe: v.number(),
  })
    .index("by_profil", ["profilId"])
    .index("by_profil_statut", ["profilId", "statut"]),

  versementsEpargne: defineTable({
    profilId: v.id("profils"),
    objectifId: v.id("objectifsEpargne"),
    montantMineur: v.number(),
    dateVersement: v.number(),
    cleIdempotence: v.string(),
    creeLe: v.number(),
  })
    .index("by_objectif_date", ["objectifId", "dateVersement"])
    .index("by_profil_idempotence", ["profilId", "cleIdempotence"]),

  postesPatrimoine: defineTable({
    profilId: v.id("profils"),
    type: typePatrimoine,
    categorie: v.string(),
    libelle: v.string(),
    valeurMineure: v.number(),
    creeLe: v.number(),
    misAJourLe: v.number(),
  })
    .index("by_profil", ["profilId"])
    .index("by_profil_type", ["profilId", "type"]),

  instantanesPatrimoine: defineTable({
    profilId: v.id("profils"),
    mois: v.string(),
    totalActifsMineur: v.number(),
    totalDettesMineur: v.number(),
    patrimoineNetMineur: v.number(),
    captureLe: v.number(),
  }).index("by_profil_mois", ["profilId", "mois"]),

  missions: defineTable({
    profilId: v.id("profils"),
    definitionId: v.string(),
    type: typeMission,
    source: sourceMission,
    cycleKey: v.string(),
    statut: statutMission,
    progression: v.number(),
    cible: v.number(),
    xpRecompense: v.number(),
    remplacementUtilise: v.boolean(),
    commenceLe: v.number(),
    echeanceLe: v.number(),
    accomplieLe: v.optional(v.number()),
  })
    .index("by_profil_cycle", ["profilId", "cycleKey"])
    .index("by_profil_statut", ["profilId", "statut"]),

  recompensesXp: defineTable({
    profilId: v.id("profils"),
    missionId: v.id("missions"),
    cycleKey: v.string(),
    cleIdempotence: v.string(),
    xp: v.number(),
    raison: v.string(),
    attribueLe: v.number(),
  })
    .index("by_profil_idempotence", ["profilId", "cleIdempotence"])
    .index("by_profil_date", ["profilId", "attribueLe"]),

  activitesUtiles: defineTable({
    profilId: v.id("profils"),
    type: v.string(),
    sourceId: v.string(),
    cleIdempotence: v.string(),
    weekKey: v.string(),
    enregistreeLe: v.number(),
  })
    .index("by_profil_idempotence", ["profilId", "cleIdempotence"])
    .index("by_profil_week", ["profilId", "weekKey"]),

  achievements: defineTable({
    profilId: v.id("profils"),
    type: typeAchievement,
    sourceId: v.string(),
    weekKey: v.string(),
    debloqueLe: v.number(),
  }).index("by_profil_type", ["profilId", "type"]),
});
