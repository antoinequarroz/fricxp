/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as abonnements from "../abonnements.js";
import type * as auth from "../auth.js";
import type * as budgets from "../budgets.js";
import type * as categories from "../categories.js";
import type * as confidentialite from "../confidentialite.js";
import type * as dashboard from "../dashboard.js";
import type * as domain_cycles from "../domain/cycles.js";
import type * as domain_dashboard from "../domain/dashboard.js";
import type * as domain_finance from "../domain/finance.js";
import type * as domain_levelCurve from "../domain/levelCurve.js";
import type * as email_envoyer from "../email/envoyer.js";
import type * as email_templates from "../email/templates.js";
import type * as gamification_regles from "../gamification/regles.js";
import type * as gamification_serveur from "../gamification/serveur.js";
import type * as http from "../http.js";
import type * as lib from "../lib.js";
import type * as missions from "../missions.js";
import type * as objectifs from "../objectifs.js";
import type * as onboarding from "../onboarding.js";
import type * as patrimoine from "../patrimoine.js";
import type * as profil from "../profil.js";
import type * as progression from "../progression.js";
import type * as transactions from "../transactions.js";
import type * as validators from "../validators.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  abonnements: typeof abonnements;
  auth: typeof auth;
  budgets: typeof budgets;
  categories: typeof categories;
  confidentialite: typeof confidentialite;
  dashboard: typeof dashboard;
  "domain/cycles": typeof domain_cycles;
  "domain/dashboard": typeof domain_dashboard;
  "domain/finance": typeof domain_finance;
  "domain/levelCurve": typeof domain_levelCurve;
  "email/envoyer": typeof email_envoyer;
  "email/templates": typeof email_templates;
  "gamification/regles": typeof gamification_regles;
  "gamification/serveur": typeof gamification_serveur;
  http: typeof http;
  lib: typeof lib;
  missions: typeof missions;
  objectifs: typeof objectifs;
  onboarding: typeof onboarding;
  patrimoine: typeof patrimoine;
  profil: typeof profil;
  progression: typeof progression;
  transactions: typeof transactions;
  validators: typeof validators;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  betterAuth: import("@convex-dev/better-auth/_generated/component.js").ComponentApi<"betterAuth">;
};
