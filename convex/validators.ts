import { ConvexError, v } from "convex/values";

export const vRythmeRevenu = v.union(
  v.literal("mensuel"),
  v.literal("bimensuel"),
  v.literal("hebdomadaire"),
  v.literal("irregulier"),
);

export const vTypeTransaction = v.union(
  v.literal("revenu"),
  v.literal("depense"),
);
export const vMois = v.string();

export function exigerMontantMineur(
  montant: number,
  { autoriserZero = false }: { autoriserZero?: boolean } = {},
) {
  const minimum = autoriserZero ? 0 : 1;
  if (!Number.isSafeInteger(montant) || montant < minimum) {
    throw new ConvexError("MONTANT_INVALIDE");
  }
  return montant;
}

export function exigerMois(mois: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mois)) {
    throw new ConvexError("MOIS_INVALIDE");
  }
  return mois;
}

export function normaliserNom(valeur: string, longueurMax = 80) {
  const nom = valeur.trim().replace(/\s+/g, " ");
  if (!nom || nom.length > longueurMax) {
    throw new ConvexError("TEXTE_INVALIDE");
  }
  return nom;
}

export function exigerCleIdempotence(cle: string) {
  const valeur = cle.trim();
  if (!/^[a-zA-Z0-9:_-]{8,100}$/.test(valeur)) {
    throw new ConvexError("CLE_IDEMPOTENCE_INVALIDE");
  }
  return valeur;
}
