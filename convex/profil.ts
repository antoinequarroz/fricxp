import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { exigerProfil } from "./lib";
import {
  exigerMontantMineur,
  normaliserNom,
  vRythmeRevenu,
} from "./validators";

export const obtenirMonProfil = query({
  args: {},
  handler: async (ctx) => exigerProfil(ctx),
});

export const mettreAJourHypotheses = mutation({
  args: {
    prenom: v.optional(v.string()),
    rythmeRevenu: v.optional(vRythmeRevenu),
    revenuNetMineur: v.optional(v.number()),
    depensesFixesMineures: v.optional(v.number()),
    epargneActuelleMineure: v.optional(v.number()),
    patrimoineActuelMineur: v.optional(v.number()),
    objectifPrioritaire: v.optional(v.string()),
    objectifPrioritaireMineur: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const patch = {
      ...(args.prenom !== undefined
        ? { prenom: normaliserNom(args.prenom, 50) }
        : {}),
      ...(args.rythmeRevenu !== undefined
        ? { rythmeRevenu: args.rythmeRevenu }
        : {}),
      ...(args.revenuNetMineur !== undefined
        ? {
            revenuNetMineur: exigerMontantMineur(args.revenuNetMineur, {
              autoriserZero: true,
            }),
          }
        : {}),
      ...(args.depensesFixesMineures !== undefined
        ? {
            depensesFixesMineures: exigerMontantMineur(
              args.depensesFixesMineures,
              {
                autoriserZero: true,
              },
            ),
          }
        : {}),
      ...(args.epargneActuelleMineure !== undefined
        ? {
            epargneActuelleMineure: exigerMontantMineur(
              args.epargneActuelleMineure,
              {
                autoriserZero: true,
              },
            ),
          }
        : {}),
      ...(args.patrimoineActuelMineur !== undefined
        ? { patrimoineActuelMineur: Math.trunc(args.patrimoineActuelMineur) }
        : {}),
      ...(args.objectifPrioritaire !== undefined
        ? { objectifPrioritaire: normaliserNom(args.objectifPrioritaire) }
        : {}),
      ...(args.objectifPrioritaireMineur !== undefined
        ? {
            objectifPrioritaireMineur: exigerMontantMineur(
              args.objectifPrioritaireMineur,
              {
                autoriserZero: true,
              },
            ),
          }
        : {}),
      misAJourLe: Date.now(),
    };
    await ctx.db.patch(profil._id, patch);
    return await ctx.db.get(profil._id);
  },
});

export const verifierChangementDevise = query({
  args: {},
  handler: async (ctx) => {
    const profil = await exigerProfil(ctx);
    const [transaction, budget, objectif, poste] = await Promise.all([
      ctx.db
        .query("transactions")
        .withIndex("by_profil_date", (q) => q.eq("profilId", profil._id))
        .first(),
      ctx.db
        .query("budgets")
        .withIndex("by_profil_mois", (q) => q.eq("profilId", profil._id))
        .first(),
      ctx.db
        .query("objectifsEpargne")
        .withIndex("by_profil", (q) => q.eq("profilId", profil._id))
        .first(),
      ctx.db
        .query("postesPatrimoine")
        .withIndex("by_profil", (q) => q.eq("profilId", profil._id))
        .first(),
    ]);
    return {
      devise: profil.devise,
      historiquePresent: Boolean(transaction || budget || objectif || poste),
    };
  },
});
