import { ConvexError, v } from "convex/values";
import { action, internalMutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { exigerProfil } from "./lib";

const FRAICHEUR_HORS_LIGNE_MS = 72 * 60 * 60 * 1000;

export const obtenirStatut = query({
  args: {},
  handler: async (ctx) => {
    const profil = await exigerProfil(ctx);
    const abonnement = await ctx.db.query("abonnements").withIndex("by_profil", (q) => q.eq("profilId", profil._id)).unique();
    const verifieLe = abonnement?.verifieLe;
    return {
      statut: abonnement?.statut ?? "gratuit",
      finDePeriode: abonnement?.finDePeriode,
      verifieLe,
      cacheValideJusqua: verifieLe ? verifieLe + FRAICHEUR_HORS_LIGNE_MS : undefined,
    };
  },
});

export const enregistrerStatutRevenueCat = internalMutation({
  args: {
    authId: v.string(),
    statut: v.union(v.literal("gratuit"), v.literal("essai"), v.literal("pro"), v.literal("grace"), v.literal("expire")),
    finDePeriode: v.optional(v.number()),
    verifieLe: v.number(),
  },
  handler: async (ctx, args) => {
    const profil = await ctx.db.query("profils").withIndex("by_auth", (q) => q.eq("authId", args.authId)).unique();
    if (!profil) throw new ConvexError("PROFIL_INTROUVABLE");
    const abonnement = await ctx.db.query("abonnements").withIndex("by_profil", (q) => q.eq("profilId", profil._id)).unique();
    const patch = { statut: args.statut, revenueCatCustomerId: args.authId, finDePeriode: args.finDePeriode, verifieLe: args.verifieLe };
    if (abonnement) await ctx.db.patch(abonnement._id, patch);
    else await ctx.db.insert("abonnements", { profilId: profil._id, ...patch });
  },
});

type RevenueCatSubscriber = {
  subscriber?: { entitlements?: Record<string, { expires_date?: string | null; grace_period_expires_date?: string | null; product_identifier?: string }> };
};

export const synchroniser = action({
  args: {},
  handler: async (ctx): Promise<{ statut: "gratuit" | "essai" | "pro" | "grace" | "expire" }> => {
    const identite = await ctx.auth.getUserIdentity();
    if (!identite) throw new ConvexError("NON_AUTHENTIFIE");
    const secret = process.env.REVENUECAT_SECRET_API_KEY;
    if (!secret) throw new ConvexError("REVENUECAT_NON_CONFIGURE");
    const reponse = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(identite.subject)}`, { headers: { Authorization: `Bearer ${secret}`, Accept: "application/json" } });
    if (!reponse.ok) throw new ConvexError("SYNCHRONISATION_REVENUECAT_ECHOUEE");
    const donnees = (await reponse.json()) as RevenueCatSubscriber;
    const droit = donnees.subscriber?.entitlements?.pro;
    const maintenant = Date.now();
    const expiration = droit?.expires_date ? Date.parse(droit.expires_date) : undefined;
    const finGrace = droit?.grace_period_expires_date ? Date.parse(droit.grace_period_expires_date) : undefined;
    const statut = finGrace && finGrace > maintenant ? "grace" : droit && (!expiration || expiration > maintenant) ? "pro" : droit ? "expire" : "gratuit";
    await ctx.runMutation(internal.abonnements.enregistrerStatutRevenueCat, { authId: identite.subject, statut, finDePeriode: finGrace ?? expiration, verifieLe: maintenant });
    return { statut };
  },
});
