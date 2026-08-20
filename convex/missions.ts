import { paginationOptsValidator } from "convex/server";
import { ConvexError, v } from "convex/values";
import type { Doc } from "./_generated/dataModel";
import type { MutationCtx } from "./_generated/server";
import { mutation, query } from "./_generated/server";
import { cycleKeyAt } from "./domain/cycles";
import { bornerProgression, calculerEtatMission } from "./gamification/regles";
import {
  attribuerXpMission,
  progressionDepuisSource,
} from "./gamification/serveur";
import { exigerProfil } from "./lib";

const vStatutMission = v.union(
  v.literal("active"),
  v.literal("accomplie"),
  v.literal("terminee_cycle"),
  v.literal("remplacee"),
);

export const listerActives = query({
  args: {},
  handler: async (ctx) => {
    const profil = await exigerProfil(ctx);
    const missions = await ctx.db
      .query("missions")
      .withIndex("by_profil_statut", (q) =>
        q.eq("profilId", profil._id).eq("statut", "active"),
      )
      .collect();
    return missions.sort((a, b) => a.echeanceLe - b.echeanceLe);
  },
});

export const listerHistorique = query({
  args: { statut: vStatutMission, paginationOpts: paginationOptsValidator },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    return await ctx.db
      .query("missions")
      .withIndex("by_profil_statut", (q) =>
        q.eq("profilId", profil._id).eq("statut", args.statut),
      )
      .order("desc")
      .paginate(args.paginationOpts);
  },
});

export const actualiser = mutation({
  args: { missionId: v.optional(v.id("missions")) },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    if (!args.missionId && profil.onboardingTermine) {
      await assurerCyclesCourants(ctx, profil);
    }
    let missions: Doc<"missions">[];
    if (args.missionId) {
      const mission = await ctx.db.get(args.missionId);
      if (!mission || mission.profilId !== profil._id) {
        throw new ConvexError("MISSION_INTROUVABLE");
      }
      missions = [mission];
    } else {
      missions = await ctx.db
        .query("missions")
        .withIndex("by_profil_statut", (q) =>
          q.eq("profilId", profil._id).eq("statut", "active"),
        )
        .collect();
    }

    const maintenant = Date.now();
    const resultats = [];
    for (const mission of missions) {
      if (mission.statut !== "active") {
        resultats.push({ missionId: mission._id, statut: mission.statut });
        continue;
      }
      const progression = bornerProgression(
        await progressionDepuisSource(ctx, profil, mission),
        mission.cible,
      );
      const statut = calculerEtatMission({
        progression,
        cible: mission.cible,
        echeanceLe: mission.echeanceLe,
        maintenant,
      });
      if (statut === "accomplie") {
        await attribuerXpMission(ctx, profil, mission, maintenant);
      }
      await ctx.db.patch(mission._id, {
        progression,
        statut,
        accomplieLe: statut === "accomplie" ? maintenant : undefined,
      });
      resultats.push({ missionId: mission._id, statut });
    }
    return resultats;
  },
});

export const validerEducation = mutation({
  args: { missionId: v.id("missions") },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const mission = await ctx.db.get(args.missionId);
    if (
      !mission ||
      mission.profilId !== profil._id ||
      mission.source !== "education"
    ) {
      throw new ConvexError("MISSION_INTROUVABLE");
    }
    if (mission.statut !== "active") {
      return { dejaTraitee: true, statut: mission.statut };
    }
    const maintenant = Date.now();
    if (maintenant >= mission.echeanceLe) {
      await ctx.db.patch(mission._id, { statut: "terminee_cycle" });
      return { dejaTraitee: false, statut: "terminee_cycle" as const };
    }
    const recompense = await attribuerXpMission(
      ctx,
      profil,
      mission,
      maintenant,
    );
    await ctx.db.patch(mission._id, {
      progression: mission.cible,
      statut: "accomplie",
      accomplieLe: maintenant,
    });
    return {
      dejaTraitee: !recompense.attribue,
      statut: "accomplie" as const,
      niveauPrecedent: recompense.niveauPrecedent,
      niveau: recompense.niveau,
    };
  },
});

export const remplacer = mutation({
  args: { missionId: v.id("missions") },
  handler: async (ctx, args) => {
    const profil = await exigerProfil(ctx);
    const mission = await ctx.db.get(args.missionId);
    if (!mission || mission.profilId !== profil._id) {
      throw new ConvexError("MISSION_INTROUVABLE");
    }
    if (mission.statut !== "active") throw new ConvexError("MISSION_INACTIVE");
    if (Date.now() >= mission.echeanceLe) {
      await ctx.db.patch(mission._id, { statut: "terminee_cycle" });
      throw new ConvexError("MISSION_EXPIREE");
    }
    const cycle = await ctx.db
      .query("missions")
      .withIndex("by_profil_cycle", (q) =>
        q.eq("profilId", profil._id).eq("cycleKey", mission.cycleKey),
      )
      .collect();
    if (cycle.some((candidate) => candidate.remplacementUtilise)) {
      throw new ConvexError("REMPLACEMENT_DEJA_UTILISE");
    }
    const maintenant = Date.now();
    await ctx.db.patch(mission._id, {
      statut: "remplacee",
      remplacementUtilise: true,
    });
    const missionId = await ctx.db.insert("missions", {
      profilId: profil._id,
      definitionId: `education-remplacement-${mission.type}`,
      type: mission.type,
      source: "education",
      cycleKey: mission.cycleKey,
      statut: "active",
      progression: 0,
      cible: 1,
      xpRecompense: mission.type === "quotidienne" ? 10 : 100,
      remplacementUtilise: true,
      commenceLe: maintenant,
      echeanceLe: mission.echeanceLe,
    });
    return { missionId };
  },
});

async function assurerCyclesCourants(
  ctx: MutationCtx,
  profil: Doc<"profils">,
): Promise<void> {
  const maintenant = Date.now();
  const jour = cycleKeyAt(maintenant, profil.fuseauHoraire, "daily");
  const mois = cycleKeyAt(maintenant, profil.fuseauHoraire, "monthly");
  const [missionsJour, missionsMois] = await Promise.all([
    ctx.db
      .query("missions")
      .withIndex("by_profil_cycle", (q) =>
        q.eq("profilId", profil._id).eq("cycleKey", jour),
      )
      .collect(),
    ctx.db
      .query("missions")
      .withIndex("by_profil_cycle", (q) =>
        q.eq("profilId", profil._id).eq("cycleKey", mois),
      )
      .collect(),
  ]);
  if (missionsJour.length === 0) {
    await ctx.db.insert("missions", {
      profilId: profil._id,
      definitionId: "enregistrer-transaction",
      type: "quotidienne",
      source: "transaction",
      cycleKey: jour,
      statut: "active",
      progression: 0,
      cible: 1,
      xpRecompense: 20,
      remplacementUtilise: false,
      commenceLe: maintenant,
      echeanceLe: maintenant + 24 * 60 * 60 * 1000,
    });
  }
  const definitionsMensuelles = [
    { definitionId: "tenir-budget", source: "budget" as const, xp: 150 },
    { definitionId: "avancer-objectif", source: "objectif" as const, xp: 200 },
    { definitionId: "bilan-mensuel", source: "education" as const, xp: 100 },
  ];
  for (const definition of definitionsMensuelles) {
    if (
      missionsMois.some(
        (mission) => mission.definitionId === definition.definitionId,
      )
    ) {
      continue;
    }
    await ctx.db.insert("missions", {
      profilId: profil._id,
      definitionId: definition.definitionId,
      type: "mensuelle",
      source: definition.source,
      cycleKey: mois,
      statut: "active",
      progression: 0,
      cible: 1,
      xpRecompense: definition.xp,
      remplacementUtilise: false,
      commenceLe: maintenant,
      echeanceLe: maintenant + 31 * 24 * 60 * 60 * 1000,
    });
  }
}
