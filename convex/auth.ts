import {
  createClient,
  type AuthFunctions,
  type GenericCtx,
} from "@convex-dev/better-auth";
import { convex } from "@convex-dev/better-auth/plugins";
import { betterAuth } from "better-auth";
import { expo } from "@better-auth/expo";
import authConfig from "./auth.config";
import { components, internal } from "./_generated/api";
import type { DataModel } from "./_generated/dataModel";

// Versions ÉPINGLÉES. @convex-dev/better-auth impose une plage stricte sur
// better-auth, et @better-auth/expo doit correspondre EXACTEMENT à better-auth.
// Jamais de `pnpm update` large sur ces trois paquets.
//
// ATTENTION — API 0.12 : dès qu'on utilise `triggers`, `authFunctions` devient
// OBLIGATOIRE. Et le plugin serveur est `convex()` importé depuis
// `@convex-dev/better-auth/plugins`, pas une méthode du client.
export const authComponent: ReturnType<typeof createClient<DataModel>> =
  createClient<DataModel>(components.betterAuth, {
    authFunctions: (internal as unknown as { auth: AuthFunctions }).auth,
    triggers: {
      user: {
        // Le profil financier est créé dans la même transaction que l'identité.
        onCreate: async (ctx, user) => {
          await ctx.db.insert("profils", {
            authId: user._id,
            prenom: user.name ?? "",
            devise: "CHF",
            locale: "fr",
            onboardingTermine: false,
            niveauFinancier: 1,
            xp: 0,
          });
        },
      },
    },
  });

export const { onCreate, onUpdate, onDelete } = authComponent.triggersApi();

export const createAuth = (ctx: GenericCtx<DataModel>) =>
  betterAuth({
    baseURL: process.env.SITE_URL,
    database: authComponent.adapter(ctx),
    emailAndPassword: { enabled: true, requireEmailVerification: true },
    // Le schéma déclaré dans app.json : sert aux redirections OAuth
    // et au retour dans l'app après authentification.
    trustedOrigins: ["fricxp://"],
    plugins: [expo(), convex({ authConfig })],
  });
