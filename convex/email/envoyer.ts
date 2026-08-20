"use node";

import { v } from "convex/values";
import { internalAction } from "../_generated/server";
import { rendreEmailAuthentification } from "./templates";

const endpointResend = "https://api.resend.com/emails";

function exigerVariable(nom: string): string {
  const valeur = process.env[nom]?.trim();
  if (!valeur) throw new Error(`Configuration e-mail manquante : ${nom}`);
  return valeur;
}

function validerDestinataire(adresse: string): string {
  const normalisee = adresse.trim().toLowerCase();
  if (
    normalisee.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalisee)
  ) {
    throw new Error("Destinataire e-mail invalide");
  }
  return normalisee;
}

function validerUrlAction(valeur: string): string {
  let url: URL;
  try {
    url = new URL(valeur);
  } catch {
    throw new Error("URL d’action invalide");
  }

  const site = process.env.SITE_URL?.trim();
  if (!site) throw new Error("Configuration e-mail manquante : SITE_URL");
  const origineAutorisee = new URL(site);
  const protocoleWeb = ["http:", "https:"].includes(origineAutorisee.protocol);
  const destinationAutorisee = protocoleWeb
    ? url.origin === origineAutorisee.origin
    : url.protocol === origineAutorisee.protocol;
  if (!destinationAutorisee) {
    throw new Error("Destination de l’URL d’action non autorisée");
  }
  return url.toString();
}

export const envoyerEmailAuthentification = internalAction({
  args: {
    destinataire: v.string(),
    type: v.union(
      v.literal("verification"),
      v.literal("reinitialisation"),
      v.literal("changement_adresse_actuelle"),
      v.literal("changement_adresse_nouvelle"),
    ),
    urlAction: v.string(),
    nouvelleAdresse: v.optional(v.string()),
    cleIdempotence: v.string(),
  },
  handler: async (_ctx, args): Promise<{ id: string }> => {
    const destinataire = validerDestinataire(args.destinataire);
    const urlAction = validerUrlAction(args.urlAction);
    if (!/^[A-Za-z0-9_.:-]{8,256}$/.test(args.cleIdempotence)) {
      throw new Error("Clé d’idempotence invalide");
    }

    const rendu = rendreEmailAuthentification({
      type: args.type,
      urlAction,
      nouvelleAdresse: args.nouvelleAdresse,
    });
    const reponse = await fetch(endpointResend, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${exigerVariable("RESEND_API_KEY")}`,
        "Content-Type": "application/json",
        "Idempotency-Key": args.cleIdempotence,
      },
      body: JSON.stringify({
        from: exigerVariable("AUTH_EMAIL_FROM"),
        to: [destinataire],
        reply_to: process.env.AUTH_REPLY_TO?.trim() || undefined,
        subject: rendu.sujet,
        html: rendu.html,
        text: rendu.texte,
      }),
    });

    const resultat = (await reponse.json().catch(() => null)) as {
      id?: string;
      message?: string;
    } | null;
    if (!reponse.ok || !resultat?.id) {
      throw new Error(`Échec de l’envoi e-mail (HTTP ${reponse.status})`);
    }
    return { id: resultat.id };
  },
});
