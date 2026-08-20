import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { exigerProfil } from "./lib";
import { normaliserNom, vTypeTransaction } from "./validators";

export const categoriesParDefaut = [
  ["Salaire", "revenu"],
  ["Autre revenu", "revenu"],
  ["Logement", "depense"],
  ["Alimentation", "depense"],
  ["Transport", "depense"],
  ["Santé", "depense"],
  ["Loisirs", "depense"],
  ["Abonnements", "depense"],
  ["Épargne", "depense"],
  ["Autre dépense", "depense"],
] as const;

export const lister = query({
  args: {
    type: v.optional(vTypeTransaction),
    inclureMasquees: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const categories = args.type
      ? await ctx.db
          .query("categories")
          .withIndex("by_profil_type", (q) =>
            q.eq("profilId", profil._id).eq("type", args.type!),
          )
          .collect()
      : await ctx.db
          .query("categories")
          .withIndex("by_profil", (q) => q.eq("profilId", profil._id))
          .collect();
    return categories
      .filter((categorie) => args.inclureMasquees || !categorie.masquee)
      .sort((a, b) => a.ordre - b.ordre || a.nom.localeCompare(b.nom));
  },
});

export const initialiserParDefaut = mutation({
  args: {},
  handler: async (ctx) => {
    const profil = await exigerProfil(ctx);
    const existante = await ctx.db
      .query("categories")
      .withIndex("by_profil", (q) => q.eq("profilId", profil._id))
      .first();
    if (existante) return { creees: 0 };
    const maintenant = Date.now();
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
    return { creees: categoriesParDefaut.length };
  },
});

export const creer = mutation({
  args: { nom: v.string(), type: vTypeTransaction },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const nom = normaliserNom(args.nom, 40);
    const nomNormalise = nom.toLocaleLowerCase("fr");
    const doublon = await ctx.db
      .query("categories")
      .withIndex("by_profil_type_nom", (q) =>
        q
          .eq("profilId", profil._id)
          .eq("type", args.type)
          .eq("nomNormalise", nomNormalise),
      )
      .unique();
    if (doublon) throw new ConvexError("CATEGORIE_EXISTANTE");
    const maintenant = Date.now();
    return await ctx.db.insert("categories", {
      profilId: profil._id,
      nom,
      nomNormalise,
      type: args.type,
      masquee: false,
      systeme: false,
      ordre: 100,
      creeLe: maintenant,
      misAJourLe: maintenant,
    });
  },
});

export const renommer = mutation({
  args: { categorieId: v.id("categories"), nom: v.string() },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const categorie = await ctx.db.get(args.categorieId);
    if (!categorie || categorie.profilId !== profil._id)
      throw new ConvexError("CATEGORIE_INTROUVABLE");
    const nom = normaliserNom(args.nom, 40);
    await ctx.db.patch(categorie._id, {
      nom,
      nomNormalise: nom.toLocaleLowerCase("fr"),
      misAJourLe: Date.now(),
    });
  },
});

export const masquer = mutation({
  args: { categorieId: v.id("categories"), masquee: v.boolean() },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const categorie = await ctx.db.get(args.categorieId);
    if (!categorie || categorie.profilId !== profil._id)
      throw new ConvexError("CATEGORIE_INTROUVABLE");
    await ctx.db.patch(categorie._id, {
      masquee: args.masquee,
      misAJourLe: Date.now(),
    });
  },
});
