import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useMutation, useQuery } from "convex/react";
import { useTranslation } from "react-i18next";
import { api } from "../../../convex/_generated/api";
import { authClient } from "../../lib/auth-client";

export default function CompteSuspendu() {
  const { t } = useTranslation();
  const etat = useQuery(api.confidentialite.obtenirEtatCompte);
  const annuler = useMutation(api.confidentialite.annulerSuppression);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState(false);
  async function recuperer() { setChargement(true); setErreur(false); try { await annuler(); router.replace("/(app)"); } catch { setErreur(true); } finally { setChargement(false); } }
  async function deconnecter() { await authClient.signOut(); router.replace("/(auth)/connexion"); }
  return <SafeAreaView className="flex-1 justify-center bg-brume-50 px-5"><View className="gap-5 rounded-lg bg-white p-5"><Text className="text-3xl font-black text-nuit-900">{t("confidentialite.suspenduTitre")}</Text><Text className="text-base leading-6 text-brume-600">{t("confidentialite.suspenduDescription", { date: etat ? new Date(etat.suppressionPrevueLe).toLocaleDateString("fr-CH") : "" })}</Text><Pressable disabled={chargement} onPress={recuperer} className="rounded-lg bg-menthe-700 p-4"><Text className="text-center font-bold text-white">{t("confidentialite.recuperer")}</Text></Pressable><Pressable onPress={deconnecter}><Text className="text-center font-bold text-nuit-900">{t("auth.seDeconnecter")}</Text></Pressable>{erreur ? <Text accessibilityRole="alert" className="text-xp-700">{t("confidentialite.recuperationErreur")}</Text> : null}</View></SafeAreaView>;
}
