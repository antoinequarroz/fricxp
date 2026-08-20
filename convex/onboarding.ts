import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { exigerProfil } from "./lib";
import { categoriesParDefaut } from "./categories";
import {
  exigerMontantMineur,
  normaliserNom,
  vRythmeRevenu,
} from "./validators";

export const obtenirEtat = query({
  args: {},
  handler: async (ctx) => {
    const profil = await exigerProfil(ctx);
    return {
      etape: profil.etapeOnboarding,
      termine: profil.onboardingTermine,
      devise: profil.devise,
      rythmeRevenu: profil.rythmeRevenu,
      revenuNetMineur: profil.revenuNetMineur,
      depensesFixesMineures: profil.depensesFixesMineures,
      epargneActuelleMineure: profil.epargneActuelleMineure,
      patrimoineActuelMineur: profil.patrimoineActuelMineur,
      objectifPrioritaire: profil.objectifPrioritaire,
      objectifPrioritaireMineur: profil.objectifPrioritaireMineur,
    };
  },
});

export const enregistrerEtape = mutation({
  args: {
    etape: v.number(),
    majeurConfirme: v.optional(v.boolean()),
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
    if (!Number.isInteger(args.etape) || args.etape < 1 || args.etape > 5) {
      throw new ConvexError("ETAPE_INVALIDE");
    }
    if (args.etape > profil.etapeOnboarding + 1) {
      throw new ConvexError("ETAPE_NON_AUTORISEE");
    }

    const patch: Record<string, string | number | boolean> = {
      etapeOnboarding: Math.max(profil.etapeOnboarding, args.etape),
      misAJourLe: Date.now(),
    };
    if (args.etape === 1) {
      if (!args.majeurConfirme || !args.rythmeRevenu)
        throw new ConvexError("ETAPE_INCOMPLETE");
      patch.majeurConfirmeLe = profil.majeurConfirmeLe ?? Date.now();
      patch.rythmeRevenu = args.rythmeRevenu;
    }
    if (args.etape === 2) {
      if (args.revenuNetMineur === undefined)
        throw new ConvexError("ETAPE_INCOMPLETE");
      patch.revenuNetMineur = exigerMontantMineur(args.revenuNetMineur, {
        autoriserZero: true,
      });
    }
    if (args.etape === 3) {
      if (args.depensesFixesMineures === undefined)
        throw new ConvexError("ETAPE_INCOMPLETE");
      patch.depensesFixesMineures = exigerMontantMineur(
        args.depensesFixesMineures,
        {
          autoriserZero: true,
        },
      );
    }
    if (args.etape === 4) {
      if (args.epargneActuelleMineure !== undefined) {
        patch.epargneActuelleMineure = exigerMontantMineur(
          args.epargneActuelleMineure,
          {
            autoriserZero: true,
          },
        );
      }
      if (args.patrimoineActuelMineur !== undefined) {
        if (!Number.isSafeInteger(args.patrimoineActuelMineur)) {
          throw new ConvexError("MONTANT_INVALIDE");
        }
        patch.patrimoineActuelMineur = args.patrimoineActuelMineur;
      }
    }
    if (args.etape === 5) {
      if (
        !args.objectifPrioritaire ||
        args.objectifPrioritaireMineur === undefined
      ) {
        throw new ConvexError("ETAPE_INCOMPLETE");
      }
      patch.objectifPrioritaire = normaliserNom(args.objectifPrioritaire);
      patch.objectifPrioritaireMineur = exigerMontantMineur(
        args.objectifPrioritaireMineur,
      );
    }
    await ctx.db.patch(profil._id, patch);
    return { etape: patch.etapeOnboarding };
  },
});

export const terminer = mutation({
  args: {},
  handler: async (ctx) => {
    const profil = await exigerProfil(ctx);
    if (profil.onboardingTermine)
      return { dejaTermine: true, niveau: profil.niveauFinancier };
    if (profil.etapeOnboarding < 5 || !profil.majeurConfirmeLe) {
      throw new ConvexError("ONBOARDING_INCOMPLET");
    }
    const maintenant = Date.now();
    const mois = new Date(maintenant).toISOString().slice(0, 7);
    const jour = new Date(maintenant).toISOString().slice(0, 10);
    const initiales = [
      {
        definitionId: "premiere-transaction",
        type: "quotidienne" as const,
        source: "transaction" as const,
        cycleKey: jour,
        xp: 20,
        jours: 1,
      },
      {
        definitionId: "premier-budget",
        type: "mensuelle" as const,
        source: "budget" as const,
        cycleKey: mois,
        xp: 150,
        jours: 31,
      },
      {
        definitionId: "premier-objectif",
        type: "mensuelle" as const,
        source: "objectif" as const,
        cycleKey: mois,
        xp: 200,
        jours: 31,
      },
    ];
    const categorieExistante = await ctx.db
      .query("categories")
      .withIndex("by_profil", (q) => q.eq("profilId", profil._id))
      .first();
    if (!categorieExistante) {
      for (const [index, [nom, type]] of categoriesParDefaut.entries()) {
        await ctx.db.insert("categories", {
          profilId: profil._id,
          nom,
          nomNormalise: nom.toLocaleLowerCase("fr"),
          type,
          masquee: false,
          systeme: true,
          ordre: index,
          creeLe: maintenant,
          misAJourLe: maintenant,
        });
      }
    }
    for (const mission of initiales) {
      await ctx.db.insert("missions", {
        profilId: profil._id,
        definitionId: mission.definitionId,
        type: mission.type,
        source: mission.source,
        cycleKey: mission.cycleKey,
        statut: "active",
        progression: 0,
        cible: 1,
        xpRecompense: mission.xp,
        remplacementUtilise: false,
        commenceLe: maintenant,
        echeanceLe: maintenant + mission.jours * 24 * 60 * 60 * 1000,
      });
    }
    await ctx.db.patch(profil._id, {
      onboardingTermine: true,
      onboardingTermineLe: maintenant,
      etapeOnboarding: 5,
      misAJourLe: maintenant,
    });
    return { dejaTermine: false, niveau: profil.niveauFinancier };
  },
});
