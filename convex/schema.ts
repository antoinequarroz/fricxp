import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const statutAbonnement = v.union(
  v.literal("gratuit"),
  v.literal("essai"),
  v.literal("pro"),
  v.literal("expire"),
);

export default defineSchema({
  profils: defineTable({
    authId: v.string(),
    prenom: v.string(),
    devise: v.string(),
    locale: v.string(),
    onboardingTermine: v.boolean(),
    niveauFinancier: v.number(),
    xp: v.number(),
  }).index("by_auth", ["authId"]),

  abonnements: defineTable({
    profilId: v.id("profils"),
    statut: statutAbonnement,
    revenueCatCustomerId: v.optional(v.string()),
    finDePeriode: v.optional(v.number()),
  })
    .index("by_profil", ["profilId"])
    .index("by_revenuecat_customer", ["revenueCatCustomerId"]),
});
