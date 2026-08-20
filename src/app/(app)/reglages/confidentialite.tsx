import { useState } from "react";
import { Pressable, ScrollView, Share, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { useTranslation } from "react-i18next";
import type { Id } from "../../../../convex/_generated/dataModel";
import { api } from "../../../../convex/_generated/api";
import { AuthButton } from "../../../components/auth/auth-button";
import { AuthField } from "../../../components/auth/auth-field";
import { authClient } from "../../../lib/auth-client";

export default function Confidentialite() {
  const { t } = useTranslation();
  const { data: session } = authClient.useSession();
  const abonnement = useQuery(api.abonnements.obtenirStatut);
  const demanderExport = useMutation(api.confidentialite.demanderExport);
  const demanderSuppression = useMutation(api.confidentialite.demanderSuppression);
  const [exportId, setExportId] = useState<Id<"exportsDonnees">>();
  const exportPret = useQuery(api.confidentialite.telechargerExport, exportId ? { exportId } : "skip");
  const [motDePasse, setMotDePasse] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [reauthentifie, setReauthentifie] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [message, setMessage] = useState<string>();

  async function reauthentifier() {
    if (!session?.user.email || !motDePasse) return;
    setChargement(true); setMessage(undefined);
    const resultat = await authClient.signIn.email({ email: session.user.email, password: motDePasse, callbackURL: "/" });
    setChargement(false);
    if (resultat.error) return setMessage(t("confidentialite.reauthErreur"));
    setMotDePasse(""); setReauthentifie(true); setMessage(t("confidentialite.reauthConfirmee"));
  }
  async function exporter(format: "csv" | "json") {
    if (!reauthentifie) return setMessage(t("confidentialite.reauthRequise"));
    setChargement(true); setMessage(undefined);
    try { const resultat = await demanderExport({ format }); setExportId(resultat.exportId); setMessage(t("confidentialite.exportPret24h")); }
    catch { setMessage(t("confidentialite.exportErreur")); }
    finally { setChargement(false); }
  }
  async function partager() {
    if (!exportPret) return;
    await Share.share({ title: exportPret.nom, message: exportPret.contenu });
  }
  async function supprimer() {
    if (!reauthentifie) return setMessage(t("confidentialite.reauthRequise"));
    setChargement(true); setMessage(undefined);
    try {
      const resultat = await demanderSuppression({ confirmation });
      // Better Auth révoque toutes les sessions ; le verrou Convex est déjà actif
      // même si l'appareil perd sa connexion juste après la demande.
      await authClient.revokeSessions().catch(() => undefined);
      setMessage(t("confidentialite.suppressionDemandee", { date: new Date(resultat.suppressionPrevueLe).toLocaleDateString("fr-CH") }));
      await authClient.signOut().catch(() => undefined);
      router.replace("/(auth)/connexion");
    } catch { setMessage(t("confidentialite.suppressionErreur")); }
    finally { setChargement(false); }
  }

  return <SafeAreaView className="flex-1 bg-brume-50"><ScrollView keyboardShouldPersistTaps="handled" contentContainerClassName="gap-5 px-5 pb-10 pt-4">
    <Pressable onPress={() => router.back()}><Text className="font-bold text-menthe-700">{t("profil.retour")}</Text></Pressable>
    <View className="gap-2"><Text className="text-3xl font-black text-nuit-900">{t("confidentialite.titre")}</Text><Text className="text-base leading-6 text-brume-600">{t("confidentialite.description")}</Text></View>
    <View className="gap-3 rounded-lg bg-white p-4"><Text className="text-lg font-extrabold text-nuit-900">{t("confidentialite.reauthTitre")}</Text><AuthField label={t("auth.motdepasse")} value={motDePasse} onChangeText={setMotDePasse} secureTextEntry autoComplete="current-password"/><AuthButton label={t(reauthentifie ? "confidentialite.reauthFaite" : "confidentialite.reauthAction")} loading={chargement} onPress={reauthentifier}/></View>
    <View className="gap-3 rounded-lg bg-white p-4"><Text className="text-lg font-extrabold text-nuit-900">{t("confidentialite.exportTitre")}</Text><Text className="text-sm leading-5 text-brume-600">{t("confidentialite.exportDescription")}</Text><View className="flex-row gap-2"><Pressable disabled={chargement} onPress={() => exporter("csv")} className="flex-1 rounded-lg bg-menthe-700 p-3"><Text className="text-center font-bold text-white">{t("confidentialite.csv")}</Text></Pressable><Pressable disabled={chargement} onPress={() => exporter("json")} className="flex-1 rounded-lg bg-menthe-700 p-3"><Text className="text-center font-bold text-white">{t("confidentialite.json")}</Text></Pressable></View>{exportPret ? <Pressable onPress={partager} className="rounded-lg bg-brume-100 p-3"><Text className="text-center font-bold text-nuit-900">{t("confidentialite.telecharger", { nom: exportPret.nom })}</Text></Pressable> : null}</View>
    <View className="gap-3 rounded-lg border border-xp-700 bg-white p-4"><Text className="text-lg font-extrabold text-xp-700">{t("confidentialite.suppressionTitre")}</Text><Text className="text-sm leading-5 text-nuit-900">{t("confidentialite.suppressionDescription")}</Text>{abonnement && ["pro", "essai", "grace"].includes(abonnement.statut) ? <Text className="rounded-lg bg-brume-100 p-3 text-sm font-bold text-nuit-900">{t("confidentialite.abonnementActif")}</Text> : null}<AuthField label={t("confidentialite.confirmationLabel")} value={confirmation} onChangeText={setConfirmation} autoCapitalize="characters"/><Pressable disabled={chargement || confirmation !== "SUPPRIMER"} onPress={supprimer} className="rounded-lg bg-xp-700 p-3 disabled:opacity-40"><Text className="text-center font-bold text-white">{t("confidentialite.supprimer")}</Text></Pressable></View>
    {message ? <Text accessibilityRole="alert" className="rounded-lg bg-brume-100 p-3 text-nuit-900">{message}</Text> : null}
  </ScrollView></SafeAreaView>;
}
