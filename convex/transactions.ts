import { paginationOptsValidator } from "convex/server";
import { ConvexError, v } from "convex/values";

import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";
import { cycleKeyAt } from "./domain/cycles";
import { exigerProfil } from "./lib";
import {
  exigerCleIdempotence,
  exigerMontantMineur,
  normaliserNom,
  vTypeTransaction,
} from "./validators";

const DELAI_ANNULATION_MS = 5_000;

async function exigerCategorie(
  ctx: MutationCtx,
  profilId: Id<"profils">,
  categorieId: Id<"categories">,
  type: Doc<"transactions">["type"],
) {
  const categorie = await ctx.db.get(categorieId);
  if (
    !categorie ||
    categorie.profilId !== profilId ||
    categorie.type !== type
  ) {
    throw new ConvexError("CATEGORIE_INVALIDE");
  }
  return categorie;
}

async function ajusterTotalMensuel(
  ctx: MutationCtx,
  profilId: Id<"profils">,
  categorieId: Id<"categories">,
  mois: string,
  difference: number,
  maintenant: number,
) {
  if (difference === 0) return;
  const total = await ctx.db
    .query("totauxCategoriesMensuels")
    .withIndex("by_profil_mois_categorie", (q) =>
      q
        .eq("profilId", profilId)
        .eq("mois", mois)
        .eq("categorieId", categorieId),
    )
    .unique();
  const prochainMontant = (total?.montantMineur ?? 0) + difference;
  if (prochainMontant < 0) throw new ConvexError("TOTAL_MENSUEL_INCOHERENT");
  if (total) {
    await ctx.db.patch(total._id, {
      montantMineur: prochainMontant,
      misAJourLe: maintenant,
    });
  } else {
    await ctx.db.insert("totauxCategoriesMensuels", {
      profilId,
      categorieId,
      mois,
      montantMineur: prochainMontant,
      misAJourLe: maintenant,
    });
  }
}

export const lister = query({
  args: {
    paginationOpts: paginationOptsValidator,
    type: v.optional(vTypeTransaction),
    categorieId: v.optional(v.id("categories")),
  },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    if (args.categorieId) {
      const categorie = await ctx.db.get(args.categorieId);
      if (!categorie || categorie.profilId !== profil._id)
        throw new ConvexError("CATEGORIE_INTROUVABLE");
    }
    const base = args.categorieId
      ? ctx.db
          .query("transactions")
          .withIndex("by_profil_categorie_date", (q) =>
            q.eq("profilId", profil._id).eq("categorieId", args.categorieId!),
          )
      : args.type
        ? ctx.db
            .query("transactions")
            .withIndex("by_profil_type_date", (q) =>
              q.eq("profilId", profil._id).eq("type", args.type!),
            )
        : ctx.db
            .query("transactions")
            .withIndex("by_profil_date", (q) => q.eq("profilId", profil._id));
    return await base
      .filter((q) => q.eq(q.field("supprimeeLe"), undefined))
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

export const creer = mutation({
  args: {
    categorieId: v.id("categories"),
    type: vTypeTransaction,
    montantMineur: v.number(),
    dateOperation: v.number(),
    note: v.optional(v.string()),
    cleIdempotence: v.string(),
  },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const cleIdempotence = exigerCleIdempotence(args.cleIdempotence);
    const existante = await ctx.db
      .query("transactions")
      .withIndex("by_profil_idempotence", (q) =>
        q.eq("profilId", profil._id).eq("cleIdempotence", cleIdempotence),
      )
      .unique();
    if (existante) return { transactionId: existante._id, dejaCreee: true };
    await exigerCategorie(ctx, profil._id, args.categorieId, args.type);
    const montantMineur = exigerMontantMineur(args.montantMineur);
    if (!Number.isFinite(args.dateOperation))
      throw new ConvexError("DATE_INVALIDE");
    const mois = cycleKeyAt(
      args.dateOperation,
      profil.fuseauHoraire,
      "monthly",
    );
    const note =
      args.note === undefined ? undefined : normaliserNom(args.note, 240);
    const maintenant = Date.now();
    const transactionId = await ctx.db.insert("transactions", {
      profilId: profil._id,
      categorieId: args.categorieId,
      type: args.type,
      montantMineur,
      dateOperation: args.dateOperation,
      mois,
      note,
      cleIdempotence,
      creeLe: maintenant,
      misAJourLe: maintenant,
    });
    await ajusterTotalMensuel(
      ctx,
      profil._id,
      args.categorieId,
      mois,
      montantMineur,
      maintenant,
    );
    return { transactionId, dejaCreee: false };
  },
});

export const modifier = mutation({
  args: {
    transactionId: v.id("transactions"),
    categorieId: v.id("categories"),
    type: vTypeTransaction,
    montantMineur: v.number(),
    dateOperation: v.number(),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const transaction = await ctx.db.get(args.transactionId);
    if (
      !transaction ||
      transaction.profilId !== profil._id ||
      transaction.supprimeeLe
    ) {
      throw new ConvexError("TRANSACTION_INTROUVABLE");
    }
    await exigerCategorie(ctx, profil._id, args.categorieId, args.type);
    const montantMineur = exigerMontantMineur(args.montantMineur);
    if (!Number.isFinite(args.dateOperation))
      throw new ConvexError("DATE_INVALIDE");
    const mois = cycleKeyAt(
      args.dateOperation,
      profil.fuseauHoraire,
      "monthly",
    );
    const maintenant = Date.now();
    await ajusterTotalMensuel(
      ctx,
      profil._id,
      transaction.categorieId,
      transaction.mois,
      -transaction.montantMineur,
      maintenant,
    );
    await ajusterTotalMensuel(
      ctx,
      profil._id,
      args.categorieId,
      mois,
      montantMineur,
      maintenant,
    );
    await ctx.db.patch(transaction._id, {
      categorieId: args.categorieId,
      type: args.type,
      montantMineur,
      dateOperation: args.dateOperation,
      mois,
      note: args.note === undefined ? undefined : normaliserNom(args.note, 240),
      misAJourLe: maintenant,
    });
  },
});

export const supprimer = mutation({
  args: { transactionId: v.id("transactions") },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const transaction = await ctx.db.get(args.transactionId);
    if (
      !transaction ||
      transaction.profilId !== profil._id ||
      transaction.supprimeeLe
    ) {
      throw new ConvexError("TRANSACTION_INTROUVABLE");
    }
    const maintenant = Date.now();
    const annulableJusqua = maintenant + DELAI_ANNULATION_MS;
    await ajusterTotalMensuel(
      ctx,
      profil._id,
      transaction.categorieId,
      transaction.mois,
      -transaction.montantMineur,
      maintenant,
    );
    await ctx.db.patch(transaction._id, {
      supprimeeLe: maintenant,
      annulableJusqua,
      misAJourLe: maintenant,
    });
    return { annulableJusqua };
  },
});

export const annulerSuppression = mutation({
  args: { transactionId: v.id("transactions") },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const transaction = await ctx.db.get(args.transactionId);
    const maintenant = Date.now();
    if (
      !transaction ||
      transaction.profilId !== profil._id ||
      !transaction.supprimeeLe ||
      !transaction.annulableJusqua ||
      maintenant > transaction.annulableJusqua
    ) {
      throw new ConvexError("ANNULATION_EXPIREE");
    }
    await ajusterTotalMensuel(
      ctx,
      profil._id,
      transaction.categorieId,
      transaction.mois,
      transaction.montantMineur,
      maintenant,
    );
    await ctx.db.patch(transaction._id, {
      supprimeeLe: undefined,
      annulableJusqua: undefined,
      misAJourLe: maintenant,
    });
  },
});
