export type TypeEmailAuthentification =
  | "verification"
  | "reinitialisation"
  | "changement_adresse_actuelle"
  | "changement_adresse_nouvelle";

export type VariablesEmailAuthentification = {
  type: TypeEmailAuthentification;
  urlAction: string;
  nouvelleAdresse?: string;
};

export type EmailRendu = {
  sujet: string;
  preheader: string;
  html: string;
  texte: string;
};

const identite = {
  marque: "FricXp",
  accent: "#2d6a5f",
  fond: "#f7f7f2",
  texte: "#14231f",
};

function echapperHtml(valeur: string): string {
  return valeur.replace(
    /[&<>'"]/g,
    (caractere) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#39;",
        '"': "&quot;",
      })[caractere]!,
  );
}

function contenuPour(variables: VariablesEmailAuthentification): {
  sujet: string;
  preheader: string;
  titre: string;
  corps: string;
  cta: string;
  expiration: string;
} {
  switch (variables.type) {
    case "verification":
      return {
        sujet: "Vérifie ton adresse e-mail — FricXp",
        preheader: "Confirme ton adresse pour commencer à utiliser FricXp.",
        titre: "Vérifie ton adresse e-mail",
        corps:
          "Confirme que cette adresse t’appartient pour accéder à tes données financières.",
        cta: "Vérifier mon adresse",
        expiration:
          "Ce lien est personnel, à usage unique et expire dans 24 heures.",
      };
    case "reinitialisation":
      return {
        sujet: "Réinitialise ton mot de passe — FricXp",
        preheader:
          "Utilise ce lien sécurisé pour choisir un nouveau mot de passe.",
        titre: "Choisis un nouveau mot de passe",
        corps:
          "Une demande de réinitialisation a été faite pour ton compte FricXp.",
        cta: "Réinitialiser mon mot de passe",
        expiration:
          "Ce lien est personnel, à usage unique et expire dans 1 heure.",
      };
    case "changement_adresse_actuelle":
      return {
        sujet: "Confirme le changement de ton adresse e-mail — FricXp",
        preheader: "Autorise le changement depuis ton adresse actuelle.",
        titre: "Confirme ce changement",
        corps: variables.nouvelleAdresse
          ? `Une demande souhaite remplacer ton adresse par ${variables.nouvelleAdresse}.`
          : "Une demande souhaite remplacer l’adresse e-mail de ton compte.",
        cta: "Autoriser le changement",
        expiration:
          "Ce lien est personnel, à usage unique et expire dans 1 heure.",
      };
    case "changement_adresse_nouvelle":
      return {
        sujet: "Vérifie ta nouvelle adresse e-mail — FricXp",
        preheader: "Confirme la nouvelle adresse de ton compte FricXp.",
        titre: "Vérifie ta nouvelle adresse",
        corps:
          "Confirme que cette nouvelle adresse t’appartient pour terminer le changement.",
        cta: "Vérifier la nouvelle adresse",
        expiration:
          "Ce lien est personnel, à usage unique et expire dans 1 heure.",
      };
  }
}

export function rendreEmailAuthentification(
  variables: VariablesEmailAuthentification,
): EmailRendu {
  const contenu = contenuPour(variables);
  const url = echapperHtml(variables.urlAction);
  const corps = echapperHtml(contenu.corps);

  return {
    sujet: contenu.sujet,
    preheader: contenu.preheader,
    html: `<!doctype html>
<html lang="fr">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
  <body style="margin:0;background:${identite.fond};color:${identite.texte};font-family:Arial,sans-serif">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0">${echapperHtml(contenu.preheader)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${identite.fond};padding:24px 12px">
      <tr><td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border-radius:16px">
          <tr><td style="padding:32px">
            <p style="margin:0 0 28px;font-size:20px;font-weight:700">${identite.marque}</p>
            <h1 style="margin:0 0 16px;font-size:28px;line-height:1.2">${echapperHtml(contenu.titre)}</h1>
            <p style="margin:0 0 24px;font-size:16px;line-height:1.6">${corps}</p>
            <p style="margin:0 0 24px"><a href="${url}" style="display:inline-block;background:${identite.accent};color:#ffffff;text-decoration:none;font-weight:700;padding:14px 20px;border-radius:10px">${echapperHtml(contenu.cta)}</a></p>
            <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#52605c">${echapperHtml(contenu.expiration)}</p>
            <p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#52605c">Si tu n’es pas à l’origine de cette demande, ignore cet e-mail. Aucun changement ne sera effectué.</p>
            <p style="margin:20px 0 6px;font-size:13px;line-height:1.5;color:#52605c">Le bouton ne fonctionne pas ? Copie ce lien dans ton navigateur :</p>
            <p style="margin:0;overflow-wrap:anywhere;font-size:13px;line-height:1.5"><a href="${url}" style="color:${identite.accent}">${url}</a></p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`,
    texte: `${identite.marque}\n\n${contenu.titre}\n\n${contenu.corps}\n\n${contenu.cta} :\n${variables.urlAction}\n\n${contenu.expiration}\n\nSi tu n’es pas à l’origine de cette demande, ignore cet e-mail. Aucun changement ne sera effectué.`,
  };
}
