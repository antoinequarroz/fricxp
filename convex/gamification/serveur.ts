import { ConvexError } from "convex/values";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx } from "../_generated/server";
import { cycleKeyAt, missionRewardKey } from "../domain/cycles";
import { levelForTotalXp } from "../domain/levelCurve";
import { xpAttribuableAujourdHui } from "./regles";

export async function progressionDepuisSource(
  ctx: MutationCtx,
  profil: Doc<"profils">,
  mission: Doc<"missions">,
): Promise<number> {
  if (mission.source === "education") return mission.progression;
  if (mission.source === "transaction") {
    const transactions = await ctx.db
      .query("transactions")
      .withIndex("by_profil_date", (q) =>
        q
          .eq("profilId", profil._id)
          .gte("dateOperation", mission.commenceLe)
          .lte("dateOperation", mission.echeanceLe),
      )
      .collect();
    return transactions.filter((transaction) => !transaction.supprimeeLe)
      .length;
  }
  if (mission.source === "budget") {
    const budgets = await ctx.db
      .query("budgets")
      .withIndex("by_profil_mois", (q) =>
        q.eq("profilId", profil._id).eq("mois", mission.cycleKey.slice(0, 7)),
      )
      .collect();
    return budgets.length;
  }
  const objectifs = await ctx.db
    .query("objectifsEpargne")
    .withIndex("by_profil", (q) => q.eq("profilId", profil._id))
    .collect();
  if (mission.definitionId === "avancer-objectif") {
    const versements = await Promise.all(
      objectifs.map((objectif) =>
        ctx.db
          .query("versementsEpargne")
          .withIndex("by_objectif_date", (q) =>
            q
              .eq("objectifId", objectif._id)
              .gte("dateVersement", mission.commenceLe)
              .lte("dateVersement", mission.echeanceLe),
          )
          .first(),
      ),
    );
    return versements.some(Boolean) ? 1 : 0;
  }
  return objectifs.length;
}

export async function attribuerXpMission(
  ctx: MutationCtx,
  profil: Doc<"profils">,
  mission: Doc<"missions">,
  maintenant: number,
): Promise<{ attribue: boolean; niveauPrecedent: number; niveau: number }> {
  const cleIdempotence = missionRewardKey(mission._id, mission.cycleKey);
  const existante = await ctx.db
    .query("recompensesXp")
    .withIndex("by_profil_idempotence", (q) =>
      q.eq("profilId", profil._id).eq("cleIdempotence", cleIdempotence),
    )
    .unique();
  if (existante) {
    return {
      attribue: false,
      niveauPrecedent: profil.niveauFinancier,
      niveau: profil.niveauFinancier,
    };
  }

  if (mission.type === "quotidienne") {
    const jour = cycleKeyAt(maintenant, profil.fuseauHoraire, "daily");
    const debutJour = Date.parse(`${jour}T00:00:00.000Z`) - 86_400_000;
    const recompensesRecentes = await ctx.db
      .query("recompensesXp")
      .withIndex("by_profil_date", (q) =>
        q.eq("profilId", profil._id).gte("attribueLe", debutJour),
      )
      .collect();
    const idsMissions = new Set(
      (
        await Promise.all(
          recompensesRecentes.map((recompense) =>
            ctx.db.get(recompense.missionId),
          ),
        )
      )
        .filter((candidate): candidate is Doc<"missions"> => candidate !== null)
        .filter((candidate) => candidate.type === "quotidienne")
        .map((candidate) => candidate._id),
    );
    const recompensesDuJour = recompensesRecentes.filter(
      (recompense) =>
        cycleKeyAt(recompense.attribueLe, profil.fuseauHoraire, "daily") ===
        jour,
    );
    const xpQuotidien = recompensesDuJour
      .filter((recompense) => idsMissions.has(recompense.missionId))
      .reduce((total, recompense) => total + recompense.xp, 0);
    if (
      !xpAttribuableAujourdHui({
        xpRecompense: mission.xpRecompense,
        xpQuotidienDejaAttribue: xpQuotidien,
      })
    ) {
      throw new ConvexError("PLAFOND_XP_QUOTIDIEN_ATTEINT");
    }
  }

  const registre = await ctx.db
    .query("recompensesXp")
    .withIndex("by_profil_date", (q) => q.eq("profilId", profil._id))
    .collect();
  const xpConfirme = registre.reduce(
    (total, recompense) => total + recompense.xp,
    0,
  );
  const niveauPrecedent = levelForTotalXp(xpConfirme);
  const nouvelXp = xpConfirme + mission.xpRecompense;
  const niveau = levelForTotalXp(nouvelXp);
  await ctx.db.insert("recompensesXp", {
    profilId: profil._id,
    missionId: mission._id,
    cycleKey: mission.cycleKey,
    cleIdempotence,
    xp: mission.xpRecompense,
    raison: mission.definitionId,
    attribueLe: maintenant,
  });
  await ctx.db.patch(profil._id, {
    xp: nouvelXp,
    niveauFinancier: niveau,
    misAJourLe: maintenant,
  });
  await enregistrerActivite(
    ctx,
    profil,
    "mission_accomplie",
    mission._id,
    `mission:${cleIdempotence}`,
    maintenant,
  );
  await debloquerAchievement(
    ctx,
    profil._id,
    "premiere_mission",
    mission._id,
    cycleKeyAt(maintenant, profil.fuseauHoraire, "weekly"),
    maintenant,
  );
  return { attribue: true, niveauPrecedent, niveau };
}

export async function enregistrerActivite(
  ctx: MutationCtx,
  profil: Doc<"profils">,
  type: string,
  sourceId: Id<"missions"> | Id<"budgets"> | Id<"objectifsEpargne">,
  cleIdempotence: string,
  maintenant: number,
): Promise<boolean> {
  const existante = await ctx.db
    .query("activitesUtiles")
    .withIndex("by_profil_idempotence", (q) =>
      q.eq("profilId", profil._id).eq("cleIdempotence", cleIdempotence),
    )
    .unique();
  if (existante) return false;
  await ctx.db.insert("activitesUtiles", {
    profilId: profil._id,
    type,
    sourceId,
    cleIdempotence,
    weekKey: cycleKeyAt(maintenant, profil.fuseauHoraire, "weekly"),
    enregistreeLe: maintenant,
  });
  return true;
}

export async function debloquerAchievement(
  ctx: MutationCtx,
  profilId: Id<"profils">,
  type: Doc<"achievements">["type"],
  sourceId: string,
  weekKey: string,
  maintenant: number,
): Promise<boolean> {
  const existant = await ctx.db
    .query("achievements")
    .withIndex("by_profil_type", (q) =>
      q.eq("profilId", profilId).eq("type", type),
    )
    .unique();
  if (existant) return false;
  await ctx.db.insert("achievements", {
    profilId,
    type,
    sourceId,
    weekKey,
    debloqueLe: maintenant,
  });
  return true;
}
