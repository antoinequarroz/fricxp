export type MonthlyAmount = {
  mois: string;
  revenusMineurs: number;
  depensesMineures: number;
};

export function calculerTauxEpargne({
  revenusMineurs,
  depensesMineures,
}: MonthlyAmount): number | null {
  if (revenusMineurs <= 0) return null;
  return Math.round(
    ((revenusMineurs - depensesMineures) / revenusMineurs) * 100,
  );
}

export function completerHistorique(
  mois: string[],
  montants: MonthlyAmount[],
): MonthlyAmount[] {
  const parMois = new Map(montants.map((item) => [item.mois, item]));
  return mois.map(
    (cle) =>
      parMois.get(cle) ?? {
        mois: cle,
        revenusMineurs: 0,
        depensesMineures: 0,
      },
  );
}

export function moisPrecedents(moisCourant: string, nombre = 6): string[] {
  const [annee, mois] = moisCourant.split("-").map(Number);
  return Array.from({ length: nombre }, (_, index) => {
    const date = new Date(Date.UTC(annee, mois - 1 - (nombre - 1 - index), 1));
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
  });
}
