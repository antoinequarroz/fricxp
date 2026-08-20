import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { exigerProfil } from "./lib";
import {
  exigerCleIdempotence,
  exigerMontantMineur,
  normaliserNom,
} from "./validators";

async function estPro(
  ctx: Parameters<typeof exigerProfil>[0],
  profilId: string,
) {
  const abonnement = await ctx.db
    .query("abonnements")
    .withIndex("by_profil", (q) => q.eq("profilId", profilId as never))
    .unique();
  return (
    abonnement?.statut === "pro" ||
    abonnement?.statut === "essai" ||
    abonnement?.statut === "grace"
  );
}

export const lister = query({
  args: {},
  handler: async (ctx) => {
    const profil = await exigerProfil(ctx);
    return await ctx.db
      .query("objectifsEpargne")
      .withIndex("by_profil", (q) => q.eq("profilId", profil._id))
      .collect();
  },
});

export const creer = mutation({
  args: {
    nom: v.string(),
    cibleMineure: v.number(),
    montantInitialMineur: v.number(),
    dateCible: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const objectifsActifs = await ctx.db
      .query("objectifsEpargne")
      .withIndex("by_profil_statut", (q) =>
        q.eq("profilId", profil._id).eq("statut", "actif"),
      )
      .collect();
    if (!(await estPro(ctx, profil._id)) && objectifsActifs.length >= 1) {
      throw new ConvexError("LIMITE_OBJECTIF_GRATUIT");
    }
    const maintenant = Date.now();
    return await ctx.db.insert("objectifsEpargne", {
      profilId: profil._id,
      nom: normaliserNom(args.nom),
      cibleMineure: exigerMontantMineur(args.cibleMineure),
      montantInitialMineur: exigerMontantMineur(args.montantInitialMineur, {
        autoriserZero: true,
      }),
      montantAtteintMineur: exigerMontantMineur(args.montantInitialMineur, {
        autoriserZero: true,
      }),
      dateCible: args.dateCible,
      statut: "actif",
      creeLe: maintenant,
      misAJourLe: maintenant,
    });
  },
});

export const ajouterVersement = mutation({
  args: {
    objectifId: v.id("objectifsEpargne"),
    montantMineur: v.number(),
    dateVersement: v.number(),
    cleIdempotence: v.string(),
  },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const objectif = await ctx.db.get(args.objectifId);
    if (!objectif || objectif.profilId !== profil._id)
      throw new ConvexError("OBJECTIF_INTROUVABLE");
    if (objectif.statut !== "actif") throw new ConvexError("OBJECTIF_INACTIF");
    const cle = exigerCleIdempotence(args.cleIdempotence);
    const existant = await ctx.db
      .query("versementsEpargne")
      .withIndex("by_profil_idempotence", (q) =>
        q.eq("profilId", profil._id).eq("cleIdempotence", cle),
      )
      .unique();
    if (existant) return { versementId: existant._id, dejaEnregistre: true };
    const montant = exigerMontantMineur(args.montantMineur);
    const versementId = await ctx.db.insert("versementsEpargne", {
      profilId: profil._id,
      objectifId: objectif._id,
      montantMineur: montant,
      dateVersement: args.dateVersement,
      cleIdempotence: cle,
      creeLe: Date.now(),
    });
    await ctx.db.patch(objectif._id, {
      montantAtteintMineur: objectif.montantAtteintMineur + montant,
      misAJourLe: Date.now(),
    });
    return { versementId, dejaEnregistre: false };
  },
});

export const changerStatut = mutation({
  args: {
    objectifId: v.id("objectifsEpargne"),
    statut: v.union(
      v.literal("actif"),
      v.literal("suspendu"),
      v.literal("cloture"),
    ),
  },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const objectif = await ctx.db.get(args.objectifId);
    if (!objectif || objectif.profilId !== profil._id)
      throw new ConvexError("OBJECTIF_INTROUVABLE");
    if (
      args.statut === "actif" &&
      objectif.statut !== "actif" &&
      !(await estPro(ctx, profil._id))
    ) {
      const actif = await ctx.db
        .query("objectifsEpargne")
        .withIndex("by_profil_statut", (q) =>
          q.eq("profilId", profil._id).eq("statut", "actif"),
        )
        .first();
      if (actif) throw new ConvexError("LIMITE_OBJECTIF_GRATUIT");
    }
    await ctx.db.patch(objectif._id, {
      statut: args.statut,
      misAJourLe: Date.now(),
    });
  },
});

export const supprimer = mutation({
  args: { objectifId: v.id("objectifsEpargne") },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const objectif = await ctx.db.get(args.objectifId);
    if (!objectif || objectif.profilId !== profil._id)
      throw new ConvexError("OBJECTIF_INTROUVABLE");
    const versements = await ctx.db
      .query("versementsEpargne")
      .withIndex("by_objectif_date", (q) => q.eq("objectifId", objectif._id))
      .collect();
    for (const versement of versements) await ctx.db.delete(versement._id);
    await ctx.db.delete(objectif._id);
  },
});
