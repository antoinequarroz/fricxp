import { ConvexError, v } from "convex/values";

import { mutation, query } from "./_generated/server";
import { calculateBudgetProgress } from "./domain/finance";
import { exigerProfil } from "./lib";
import { exigerMois, exigerMontantMineur } from "./validators";

const MAX_BUDGETS_PAR_PROFIL = 50;

export const listerParMois = query({
  args: { mois: v.string() },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const mois = exigerMois(args.mois);
    const [budgets, totaux] = await Promise.all([
      ctx.db
        .query("budgets")
        .withIndex("by_profil_mois", (q) =>
          q.eq("profilId", profil._id).eq("mois", mois),
        )
        .collect(),
      ctx.db
        .query("totauxCategoriesMensuels")
        .withIndex("by_profil_mois", (q) =>
          q.eq("profilId", profil._id).eq("mois", mois),
        )
        .collect(),
    ]);
    const totalParCategorie = new Map(
      totaux.map((total) => [total.categorieId, total.montantMineur] as const),
    );
    return budgets.map((budget) => ({
      ...budget,
      progression: calculateBudgetProgress(
        totalParCategorie.get(budget.categorieId) ?? 0,
        budget.plafondMineur,
      ),
    }));
  },
});

export const enregistrer = mutation({
  args: {
    categorieId: v.id("categories"),
    mois: v.string(),
    plafondMineur: v.number(),
    report: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const categorie = await ctx.db.get(args.categorieId);
    if (
      !categorie ||
      categorie.profilId !== profil._id ||
      categorie.type !== "depense"
    ) {
      throw new ConvexError("CATEGORIE_INVALIDE");
    }
    const mois = exigerMois(args.mois);
    const plafondMineur = exigerMontantMineur(args.plafondMineur);
    const existant = await ctx.db
      .query("budgets")
      .withIndex("by_profil_mois_categorie", (q) =>
        q
          .eq("profilId", profil._id)
          .eq("mois", mois)
          .eq("categorieId", args.categorieId),
      )
      .unique();
    const maintenant = Date.now();
    if (existant) {
      await ctx.db.patch(existant._id, {
        plafondMineur,
        report: args.report ?? existant.report,
        misAJourLe: maintenant,
      });
      return existant._id;
    }
    const compte = await ctx.db
      .query("budgets")
      .withIndex("by_profil_mois", (q) => q.eq("profilId", profil._id))
      .collect();
    if (compte.length >= MAX_BUDGETS_PAR_PROFIL)
      throw new ConvexError("LIMITE_BUDGETS_ATTEINTE");
    return await ctx.db.insert("budgets", {
      profilId: profil._id,
      categorieId: args.categorieId,
      mois,
      plafondMineur,
      report: args.report ?? false,
      creeLe: maintenant,
      misAJourLe: maintenant,
    });
  },
});

export const supprimer = mutation({
  args: { budgetId: v.id("budgets") },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const budget = await ctx.db.get(args.budgetId);
    if (!budget || budget.profilId !== profil._id)
      throw new ConvexError("BUDGET_INTROUVABLE");
    await ctx.db.delete(budget._id);
  },
});
