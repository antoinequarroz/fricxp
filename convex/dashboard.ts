import { query } from "./_generated/server";
import { cycleKeyAt } from "./domain/cycles";
import {
  calculerTauxEpargne,
  completerHistorique,
  moisPrecedents,
  type MonthlyAmount,
} from "./domain/dashboard";
import { getLevelProgress } from "./domain/levelCurve";
import { exigerProfil } from "./lib";

export const obtenir = query({
  args: {},
  handler: async (ctx) => {
    const profil = await exigerProfil(ctx);
    const maintenant = Date.now();
    const moisCourant = cycleKeyAt(maintenant, profil.fuseauHoraire, "monthly");
    const moisAffiches = moisPrecedents(moisCourant);
    const [totaux, categories, budgets, objectifs, postes, instantanes] =
      await Promise.all([
        Promise.all(
          moisAffiches.map((mois) =>
            ctx.db
              .query("totauxCategoriesMensuels")
              .withIndex("by_profil_mois", (q) =>
                q.eq("profilId", profil._id).eq("mois", mois),
              )
              .collect(),
          ),
        ),
        ctx.db
          .query("categories")
          .withIndex("by_profil", (q) => q.eq("profilId", profil._id))
          .collect(),
        ctx.db
          .query("budgets")
          .withIndex("by_profil_mois", (q) =>
            q.eq("profilId", profil._id).eq("mois", moisCourant),
          )
          .collect(),
        ctx.db
          .query("objectifsEpargne")
          .withIndex("by_profil_statut", (q) =>
            q.eq("profilId", profil._id).eq("statut", "actif"),
          )
          .collect(),
        ctx.db
          .query("postesPatrimoine")
          .withIndex("by_profil", (q) => q.eq("profilId", profil._id))
          .collect(),
        ctx.db
          .query("instantanesPatrimoine")
          .withIndex("by_profil_mois", (q) => q.eq("profilId", profil._id))
          .collect(),
      ]);

    const categorieParId = new Map(categories.map((item) => [item._id, item]));
    const historiqueBrut: MonthlyAmount[] = totaux.map((lignes, index) => {
      let revenusMineurs = 0;
      let depensesMineures = 0;
      for (const ligne of lignes) {
        const type = categorieParId.get(ligne.categorieId)?.type;
        if (type === "revenu") revenusMineurs += ligne.montantMineur;
        if (type === "depense") depensesMineures += ligne.montantMineur;
      }
      return { mois: moisAffiches[index], revenusMineurs, depensesMineures };
    });
    const historique = completerHistorique(moisAffiches, historiqueBrut);
    const moisActuel = historique.at(-1)!;
    const depensesParCategorie = totaux
      .at(-1)!
      .filter(
        (ligne) => categorieParId.get(ligne.categorieId)?.type === "depense",
      )
      .map((ligne) => ({
        categorie: categorieParId.get(ligne.categorieId)!.nom,
        montantMineur: ligne.montantMineur,
      }))
      .filter((ligne) => ligne.montantMineur > 0)
      .sort((a, b) => b.montantMineur - a.montantMineur);
    const totalActifsMineur = postes
      .filter((poste) => poste.type === "actif")
      .reduce((total, poste) => total + poste.valeurMineure, 0);
    const totalDettesMineur = postes
      .filter((poste) => poste.type === "dette")
      .reduce((total, poste) => total + poste.valeurMineure, 0);
    const objectif = objectifs.sort((a, b) => a.creeLe - b.creeLe)[0] ?? null;

    return {
      actualiseLe: maintenant,
      devise: profil.devise,
      moisCourant,
      budget: {
        plafondMineur: budgets.reduce(
          (total, item) => total + item.plafondMineur,
          0,
        ),
        depenseMineure: moisActuel.depensesMineures,
        renseigne: budgets.length > 0,
      },
      objectif: objectif
        ? {
            nom: objectif.nom,
            atteintMineur: objectif.montantAtteintMineur,
            cibleMineure: objectif.cibleMineure,
          }
        : null,
      patrimoine: {
        netMineur: totalActifsMineur - totalDettesMineur,
        renseigne: postes.length > 0,
        historique: instantanes
          .sort((a, b) => a.mois.localeCompare(b.mois))
          .slice(-6)
          .map((item) => ({
            mois: item.mois,
            netMineur: item.patrimoineNetMineur,
          })),
      },
      niveau: getLevelProgress(profil.xp),
      statistiques: {
        historique,
        depensesParCategorie,
        tauxEpargne: calculerTauxEpargne(moisActuel),
        donneesUtilisees: {
          revenusMineurs: moisActuel.revenusMineurs,
          depensesMineures: moisActuel.depensesMineures,
        },
      },
      vide:
        historique.every(
          (item) => item.revenusMineurs === 0 && item.depensesMineures === 0,
        ) &&
        budgets.length === 0 &&
        objectifs.length === 0 &&
        postes.length === 0,
    };
  },
});
