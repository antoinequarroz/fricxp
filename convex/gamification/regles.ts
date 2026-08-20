export const PLAFOND_XP_QUOTIDIEN = 30;

export type EtatMissionCalcule = "active" | "accomplie" | "terminee_cycle";

export function bornerProgression(progression: number, cible: number): number {
  if (!Number.isFinite(progression) || progression < 0) {
    throw new RangeError("progression must be a non-negative finite number");
  }
  if (!Number.isFinite(cible) || cible <= 0) {
    throw new RangeError("target must be a positive finite number");
  }
  return Math.min(progression, cible);
}

export function calculerEtatMission(args: {
  progression: number;
  cible: number;
  echeanceLe: number;
  maintenant: number;
}): EtatMissionCalcule {
  const progression = bornerProgression(args.progression, args.cible);
  if (progression >= args.cible) return "accomplie";
  return args.maintenant >= args.echeanceLe ? "terminee_cycle" : "active";
}

export function xpAttribuableAujourdHui(args: {
  xpRecompense: number;
  xpQuotidienDejaAttribue: number;
}): boolean {
  if (
    !Number.isSafeInteger(args.xpRecompense) ||
    args.xpRecompense < 0 ||
    !Number.isSafeInteger(args.xpQuotidienDejaAttribue) ||
    args.xpQuotidienDejaAttribue < 0
  ) {
    throw new RangeError("XP values must be non-negative safe integers");
  }
  return (
    args.xpQuotidienDejaAttribue + args.xpRecompense <= PLAFOND_XP_QUOTIDIEN
  );
}

export function streakDepuisSemaines(
  semainesActives: readonly string[],
  semaineCourante: string,
): { courant: number; meilleur: number; activeCetteSemaine: boolean } {
  const semaines = [...new Set(semainesActives)]
    .map((cle) => ({ cle, lundi: lundiUtc(cle) }))
    .sort((a, b) => a.lundi - b.lundi);
  let meilleur = 0;
  let serie = 0;
  let precedente: number | undefined;
  for (const semaine of semaines) {
    serie = precedente === semaine.lundi - 604_800_000 ? serie + 1 : 1;
    meilleur = Math.max(meilleur, serie);
    precedente = semaine.lundi;
  }

  const courante = lundiUtc(semaineCourante);
  const ensemble = new Set(semaines.map((semaine) => semaine.lundi));
  const activeCetteSemaine = ensemble.has(courante);
  let curseur = activeCetteSemaine ? courante : courante - 604_800_000;
  let courant = 0;
  while (ensemble.has(curseur)) {
    courant += 1;
    curseur -= 604_800_000;
  }
  return { courant, meilleur, activeCetteSemaine };
}

function lundiUtc(cle: string): number {
  const resultat = /^(\d{4})-W(\d{2})$/.exec(cle);
  if (!resultat) throw new RangeError("invalid ISO week key");
  const annee = Number(resultat[1]);
  const semaine = Number(resultat[2]);
  if (semaine < 1 || semaine > 53) throw new RangeError("invalid ISO week key");
  const quatreJanvier = Date.UTC(annee, 0, 4);
  const jourIso = new Date(quatreJanvier).getUTCDay() || 7;
  const lundiSemaineUn = quatreJanvier - (jourIso - 1) * 86_400_000;
  const lundi = lundiSemaineUn + (semaine - 1) * 604_800_000;
  const jeudi = new Date(lundi + 3 * 86_400_000);
  if (jeudi.getUTCFullYear() !== annee) {
    throw new RangeError("invalid ISO week key");
  }
  return lundi;
}
