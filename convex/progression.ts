import { mutation, query } from "./_generated/server";
import { cycleKeyAt } from "./domain/cycles";
import { getLevelProgress } from "./domain/levelCurve";
import { streakDepuisSemaines } from "./gamification/regles";
import {
  debloquerAchievement,
  enregistrerActivite,
} from "./gamification/serveur";
import { exigerProfil } from "./lib";

const achievementsMvp = [
  "premier_budget",
  "premiere_mission",
  "premier_objectif",
  "quatre_semaines",
] as const;

export const obtenir = query({
  args: {},
  handler: async (ctx) => {
    const profil = await exigerProfil(ctx);
    const [recompenses, activites, achievements] = await Promise.all([
      ctx.db
        .query("recompensesXp")
        .withIndex("by_profil_date", (q) => q.eq("profilId", profil._id))
        .order("desc")
        .collect(),
      ctx.db
        .query("activitesUtiles")
        .withIndex("by_profil_week", (q) => q.eq("profilId", profil._id))
        .collect(),
      Promise.all(
        achievementsMvp.map((type) =>
          ctx.db
            .query("achievements")
            .withIndex("by_profil_type", (q) =>
              q.eq("profilId", profil._id).eq("type", type),
            )
            .unique(),
        ),
      ),
    ]);
    const semaineCourante = cycleKeyAt(
      Date.now(),
      profil.fuseauHoraire,
      "weekly",
    );
    const streak = streakDepuisSemaines(
      activites.map((activite) => activite.weekKey),
      semaineCourante,
    );
    const xpConfirme = recompenses.reduce(
      (total, recompense) => total + recompense.xp,
      0,
    );
    return {
      ...getLevelProgress(xpConfirme),
      streak,
      recompensesRecentes: recompenses.slice(0, 20),
      achievements: achievementsMvp.map((type, index) => ({
        type,
        acquis: achievements[index] ?? null,
      })),
    };
  },
});

export const synchroniserJalons = mutation({
  args: {},
  handler: async (ctx) => {
    const profil = await exigerProfil(ctx);
    const maintenant = Date.now();
    const semaine = cycleKeyAt(maintenant, profil.fuseauHoraire, "weekly");
    const [budget, objectifs] = await Promise.all([
      ctx.db
        .query("budgets")
        .withIndex("by_profil_mois", (q) => q.eq("profilId", profil._id))
        .first(),
      ctx.db
        .query("objectifsEpargne")
        .withIndex("by_profil", (q) => q.eq("profilId", profil._id))
        .collect(),
    ]);

    if (budget) {
      await enregistrerActivite(
        ctx,
        profil,
        "budget_cree",
        budget._id,
        `budget:${budget._id}`,
        budget.creeLe,
      );
      await debloquerAchievement(
        ctx,
        profil._id,
        "premier_budget",
        budget._id,
        cycleKeyAt(budget.creeLe, profil.fuseauHoraire, "weekly"),
        maintenant,
      );
    }

    const objectifAtteint = objectifs
      .filter(
        (objectif) => objectif.montantAtteintMineur >= objectif.cibleMineure,
      )
      .sort((a, b) => a.misAJourLe - b.misAJourLe)[0];
    if (objectifAtteint) {
      await enregistrerActivite(
        ctx,
        profil,
        "objectif_atteint",
        objectifAtteint._id,
        `objectif-atteint:${objectifAtteint._id}`,
        objectifAtteint.misAJourLe,
      );
      await debloquerAchievement(
        ctx,
        profil._id,
        "premier_objectif",
        objectifAtteint._id,
        cycleKeyAt(objectifAtteint.misAJourLe, profil.fuseauHoraire, "weekly"),
        maintenant,
      );
    }

    const activites = await ctx.db
      .query("activitesUtiles")
      .withIndex("by_profil_week", (q) => q.eq("profilId", profil._id))
      .collect();
    const semaines = [
      ...new Set(activites.map((activite) => activite.weekKey)),
    ];
    if (semaines.length >= 4) {
      await debloquerAchievement(
        ctx,
        profil._id,
        "quatre_semaines",
        semaines.sort()[3],
        semaine,
        maintenant,
      );
    }
    return {
      ...streakDepuisSemaines(semaines, semaine),
      synchroniseLe: maintenant,
    };
  },
});
