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
          const maintenant = Date.now();
          await ctx.db.insert("profils", {
            authId: user._id,
            prenom: user.name ?? "",
            devise: "CHF",
            locale: "fr",
            fuseauHoraire: "Europe/Zurich",
            onboardingTermine: false,
            etapeOnboarding: 0,
            niveauFinancier: 1,
            xp: 0,
            creeLe: maintenant,
            misAJourLe: maintenant,
          });
        },
      },
    },
  });

export const { onCreate, onUpdate, onDelete } = authComponent.triggersApi();

function cleEmail(type: string, identifiant: string, url: string) {
  let empreinte = 2166136261;
  for (const caractere of url) {
    empreinte ^= caractere.charCodeAt(0);
    empreinte = Math.imul(empreinte, 16777619);
  }
  return `auth:${type}:${identifiant}:${(empreinte >>> 0).toString(16)}`;
}

async function envoyerEmailAuth(
  ctx: GenericCtx<DataModel>,
  args: {
    destinataire: string;
    type:
      | "verification"
      | "reinitialisation"
      | "changement_adresse_actuelle"
      | "changement_adresse_nouvelle";
    urlAction: string;
    identifiant: string;
    nouvelleAdresse?: string;
  },
) {
  if (!("runAction" in ctx)) throw new Error("Contexte e-mail indisponible");
  await ctx.runAction(internal.email.envoyer.envoyerEmailAuthentification, {
    destinataire: args.destinataire,
    type: args.type,
    urlAction: args.urlAction,
    nouvelleAdresse: args.nouvelleAdresse,
    cleIdempotence: cleEmail(args.type, args.identifiant, args.urlAction),
  });
}

export const createAuth = (ctx: GenericCtx<DataModel>) =>
  betterAuth({
    baseURL: process.env.SITE_URL,
    database: authComponent.adapter(ctx),
    rateLimit: {
      enabled: true,
      window: 60,
      max: 10,
    },
    emailVerification: {
      sendOnSignUp: true,
      expiresIn: 24 * 60 * 60,
      sendVerificationEmail: async ({ user, url }) => {
        await envoyerEmailAuth(ctx, {
          destinataire: user.email,
          type: "verification",
          urlAction: url,
          identifiant: user.id,
        });
      },
    },
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      resetPasswordTokenExpiresIn: 60 * 60,
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        await envoyerEmailAuth(ctx, {
          destinataire: user.email,
          type: "reinitialisation",
          urlAction: url,
          identifiant: user.id,
        });
      },
    },
    user: {
      changeEmail: {
        enabled: true,
        sendChangeEmailConfirmation: async ({ user, newEmail, url }) => {
          await envoyerEmailAuth(ctx, {
            destinataire: user.email,
            type: "changement_adresse_actuelle",
            urlAction: url,
            identifiant: user.id,
            nouvelleAdresse: newEmail,
          });
        },
      },
    },
    // Le schéma déclaré dans app.json : sert aux redirections OAuth
    // et au retour dans l'app après authentification.
    trustedOrigins: ["fricxp://"],
    plugins: [expo(), convex({ authConfig })],
  });
