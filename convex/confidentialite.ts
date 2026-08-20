import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { exigerProfil } from "./lib";

const JOUR = 24 * 60 * 60 * 1000;

async function profilSansVerifierSuppression(ctx: Parameters<typeof exigerProfil>[0]) {
  const identite = await ctx.auth.getUserIdentity();
  if (!identite) throw new ConvexError("NON_AUTHENTIFIE");
  const profil = await ctx.db
    .query("profils")
    .withIndex("by_auth", (q) => q.eq("authId", identite.subject))
    .unique();
  if (!profil) throw new ConvexError("PROFIL_INTROUVABLE");
  return profil;
}

export const obtenirEtatCompte = query({
  args: {},
  handler: async (ctx) => {
    const profil = await profilSansVerifierSuppression(ctx);
    const demande = await ctx.db
      .query("demandesSuppression")
      .withIndex("by_profil", (q) => q.eq("profilId", profil._id))
      .order("desc")
      .first();
    return demande && !demande.annuleeLe
      ? { suppressionPrevueLe: demande.suppressionPrevueLe }
      : null;
  },
});

export const demanderExport = mutation({
  args: { format: v.union(v.literal("csv"), v.literal("json")) },
  handler: async (ctx, { format }) => {
    const profil = await exigerProfil(ctx);
    const maintenant = Date.now();
    const exportId = await ctx.db.insert("exportsDonnees", {
      profilId: profil._id,
      format,
      demandeLe: maintenant,
      expireLe: maintenant + JOUR,
    });
    return { exportId, expireLe: maintenant + JOUR };
  },
});

function csvCell(value: unknown) {
  const texte = value == null ? "" : String(value);
  return `"${texte.replaceAll('"', '""')}"`;
}

export const telechargerExport = query({
  args: { exportId: v.id("exportsDonnees") },
  handler: async (ctx, { exportId }) => {
    const profil = await exigerProfil(ctx);
    const demande = await ctx.db.get(exportId);
    if (!demande || demande.profilId !== profil._id)
      throw new ConvexError("EXPORT_INTROUVABLE");
    if (Date.now() > demande.expireLe) throw new ConvexError("EXPORT_EXPIRE");

    const [categories, transactions, budgets, objectifs, versements, postes, instantanes, missions, recompenses, activites, achievements, abonnement] =
      await Promise.all([
        ctx.db.query("categories").withIndex("by_profil", (q) => q.eq("profilId", profil._id)).collect(),
        ctx.db.query("transactions").withIndex("by_profil_date", (q) => q.eq("profilId", profil._id)).collect(),
        ctx.db.query("budgets").withIndex("by_profil_mois", (q) => q.eq("profilId", profil._id)).collect(),
        ctx.db.query("objectifsEpargne").withIndex("by_profil", (q) => q.eq("profilId", profil._id)).collect(),
        ctx.db.query("versementsEpargne").filter((q) => q.eq(q.field("profilId"), profil._id)).collect(),
        ctx.db.query("postesPatrimoine").withIndex("by_profil", (q) => q.eq("profilId", profil._id)).collect(),
        ctx.db.query("instantanesPatrimoine").filter((q) => q.eq(q.field("profilId"), profil._id)).collect(),
        ctx.db.query("missions").filter((q) => q.eq(q.field("profilId"), profil._id)).collect(),
        ctx.db.query("recompensesXp").filter((q) => q.eq(q.field("profilId"), profil._id)).collect(),
        ctx.db.query("activitesUtiles").filter((q) => q.eq(q.field("profilId"), profil._id)).collect(),
        ctx.db.query("achievements").filter((q) => q.eq(q.field("profilId"), profil._id)).collect(),
        ctx.db.query("abonnements").withIndex("by_profil", (q) => q.eq("profilId", profil._id)).unique(),
      ]);

    if (demande.format === "csv") {
      const noms = new Map(categories.map((categorie) => [categorie._id, categorie.nom]));
      const lignes = [
        ["type", "date", "categorie", "montant_mineur", "devise", "note"],
        ...transactions.map((transaction) => [transaction.type, new Date(transaction.dateOperation).toISOString(), noms.get(transaction.categorieId) ?? "", transaction.montantMineur, profil.devise, transaction.note ?? ""]),
        ...budgets.map((budget) => ["budget", budget.mois, noms.get(budget.categorieId) ?? "", budget.plafondMineur, profil.devise, ""]),
        ...versements.map((versement) => ["versement_epargne", new Date(versement.dateVersement).toISOString(), versement.objectifId, versement.montantMineur, profil.devise, ""]),
        ...postes.map((poste) => [poste.type, new Date(poste.misAJourLe).toISOString(), poste.libelle, poste.valeurMineure, profil.devise, poste.categorie]),
      ];
      return { format: "csv" as const, nom: `fricxp-finances-${new Date(demande.demandeLe).toISOString().slice(0, 10)}.csv`, contenu: lignes.map((ligne) => ligne.map(csvCell).join(",")).join("\n"), expireLe: demande.expireLe };
    }
    const contenu = JSON.stringify({ exporteLe: new Date().toISOString(), profil, abonnement, categories, transactions, budgets, objectifs, versements, patrimoine: { postes, instantanes }, gamification: { missions, recompenses, activites, achievements } }, null, 2);
    return { format: "json" as const, nom: `fricxp-donnees-${new Date(demande.demandeLe).toISOString().slice(0, 10)}.json`, contenu, expireLe: demande.expireLe };
  },
});

export const demanderSuppression = mutation({
  args: { confirmation: v.string() },
  handler: async (ctx, { confirmation }) => {
    if (confirmation !== "SUPPRIMER") throw new ConvexError("CONFIRMATION_INVALIDE");
    const profil = await exigerProfil(ctx);
    const abonnement = await ctx.db.query("abonnements").withIndex("by_profil", (q) => q.eq("profilId", profil._id)).unique();
    const maintenant = Date.now();
    const suppressionPrevueLe = maintenant + 7 * JOUR;
    await ctx.db.insert("demandesSuppression", { profilId: profil._id, demandeeLe: maintenant, suppressionPrevueLe });
    return { suppressionPrevueLe, abonnementActif: abonnement?.statut === "pro" || abonnement?.statut === "essai" || abonnement?.statut === "grace" };
  },
});

export const annulerSuppression = mutation({
  args: {},
  handler: async (ctx) => {
    const profil = await profilSansVerifierSuppression(ctx);
    const demande = await ctx.db.query("demandesSuppression").withIndex("by_profil", (q) => q.eq("profilId", profil._id)).order("desc").first();
    if (!demande || demande.annuleeLe) throw new ConvexError("DEMANDE_INTROUVABLE");
    if (Date.now() > demande.suppressionPrevueLe) throw new ConvexError("DELAI_EXPIRE");
    await ctx.db.patch(demande._id, { annuleeLe: Date.now() });
  },
});
