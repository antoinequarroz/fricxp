import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { exigerProfil } from "./lib";
import { exigerMontantMineur, normaliserNom } from "./validators";

async function synthese(
  ctx: Parameters<typeof exigerProfil>[0],
  profilId: never,
) {
  const postes = await ctx.db
    .query("postesPatrimoine")
    .withIndex("by_profil", (q) => q.eq("profilId", profilId))
    .collect();
  const actifs = postes
    .filter((p) => p.type === "actif")
    .reduce((s, p) => s + p.valeurMineure, 0);
  const dettes = postes
    .filter((p) => p.type === "dette")
    .reduce((s, p) => s + p.valeurMineure, 0);
  return {
    postes,
    totalActifsMineur: actifs,
    totalDettesMineur: dettes,
    patrimoineNetMineur: actifs - dettes,
  };
}

export const obtenirSynthese = query({
  args: {},
  handler: async (ctx) => {
    const profil = await exigerProfil(ctx);
    const resultat = await synthese(ctx, profil._id as never);
    const instantanes = await ctx.db
      .query("instantanesPatrimoine")
      .withIndex("by_profil_mois", (q) => q.eq("profilId", profil._id))
      .collect();
    return {
      ...resultat,
      instantanes: instantanes.sort((a, b) => a.mois.localeCompare(b.mois)),
      devise: profil.devise,
    };
  },
});

export const enregistrerPoste = mutation({
  args: {
    posteId: v.optional(v.id("postesPatrimoine")),
    type: v.union(v.literal("actif"), v.literal("dette")),
    categorie: v.string(),
    libelle: v.string(),
    valeurMineure: v.number(),
  },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const maintenant = Date.now();
    const valeurs = {
      type: args.type,
      categorie: normaliserNom(args.categorie, 50),
      libelle: normaliserNom(args.libelle, 80),
      valeurMineure: exigerMontantMineur(args.valeurMineure, {
        autoriserZero: true,
      }),
      misAJourLe: maintenant,
    };
    if (args.posteId) {
      const poste = await ctx.db.get(args.posteId);
      if (!poste || poste.profilId !== profil._id)
        throw new ConvexError("POSTE_INTROUVABLE");
      await ctx.db.patch(poste._id, valeurs);
      return poste._id;
    }
    return await ctx.db.insert("postesPatrimoine", {
      profilId: profil._id,
      ...valeurs,
      creeLe: maintenant,
    });
  },
});

export const supprimerPoste = mutation({
  args: { posteId: v.id("postesPatrimoine") },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const poste = await ctx.db.get(args.posteId);
    if (!poste || poste.profilId !== profil._id)
      throw new ConvexError("POSTE_INTROUVABLE");
    await ctx.db.delete(poste._id);
  },
});

export const capturerMois = mutation({
  args: { mois: v.string() },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(args.mois))
      throw new ConvexError("MOIS_INVALIDE");
    const existant = await ctx.db
      .query("instantanesPatrimoine")
      .withIndex("by_profil_mois", (q) =>
        q.eq("profilId", profil._id).eq("mois", args.mois),
      )
      .unique();
    if (existant) return existant._id;
    const resultat = await synthese(ctx, profil._id as never);
    return await ctx.db.insert("instantanesPatrimoine", {
      profilId: profil._id,
      mois: args.mois,
      totalActifsMineur: resultat.totalActifsMineur,
      totalDettesMineur: resultat.totalDettesMineur,
      patrimoineNetMineur: resultat.patrimoineNetMineur,
      captureLe: Date.now(),
    });
  },
});
