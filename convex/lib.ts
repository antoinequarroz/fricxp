import type { QueryCtx, MutationCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";

// Une seule façon de résoudre l'identité, utilisée partout.
// Toute fonction publique commence par ça, AVANT la moindre lecture.
export async function exigerProfil(
  ctx: QueryCtx | MutationCtx,
): Promise<Doc<"profils">> {
  const identite = await ctx.auth.getUserIdentity();
  if (!identite) throw new Error("Non authentifié");

  const profil = await ctx.db
    .query("profils")
    .withIndex("by_auth", (q) => q.eq("authId", identite.subject))
    .unique();

  if (!profil) throw new Error("Profil introuvable");
  return profil;
}
