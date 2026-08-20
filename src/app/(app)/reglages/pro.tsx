import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useAction, useQuery } from "convex/react";
import { useTranslation } from "react-i18next";
import type { PurchasesPackage } from "react-native-purchases";
import { api } from "../../../../convex/_generated/api";
import { authClient } from "../../../lib/auth-client";
import { acheterOffre, chargerOffres, initAchats, restaurerAchats } from "../../../lib/achats";

export default function FricXpPro() {
  const { t } = useTranslation();
  const { data: session } = authClient.useSession();
  const statut = useQuery(api.abonnements.obtenirStatut);
  const synchroniser = useAction(api.abonnements.synchroniser);
  const [offres, setOffres] = useState<PurchasesPackage[]>([]);
  const [chargement, setChargement] = useState(true);
  const [action, setAction] = useState<string>();
  const [message, setMessage] = useState<string>();

  async function actualiserOffres() {
    if (!session?.user.id) return;
    setChargement(true);
    setMessage(undefined);
    try {
      initAchats(session.user.id);
      setOffres(await chargerOffres());
      await synchroniser();
    } catch {
      setMessage(t("abonnement.erreurs.offres"));
    } finally { setChargement(false); }
  }
  // Le changement de compte impose de recharger les offres liées à son identifiant RevenueCat.
  // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
  useEffect(() => { void actualiserOffres(); }, [session?.user.id]);

  async function acheter(offre: PurchasesPackage) {
    setAction(offre.identifier); setMessage(undefined);
    try {
      const actif = await acheterOffre(offre);
      await synchroniser();
      setMessage(t(actif ? "abonnement.achatConfirme" : "abonnement.erreurs.achat"));
    } catch (erreur) {
      const annule = Boolean((erreur as { userCancelled?: boolean }).userCancelled);
      setMessage(t(annule ? "abonnement.achatAnnule" : "abonnement.erreurs.achat"));
    } finally { setAction(undefined); }
  }
  async function restaurer() {
    setAction("restauration"); setMessage(undefined);
    try {
      const actif = await restaurerAchats(); await synchroniser();
      setMessage(t(actif ? "abonnement.restaure" : "abonnement.rienARestaurer"));
    } catch { setMessage(t("abonnement.erreurs.restauration")); }
    finally { setAction(undefined); }
  }

  return <SafeAreaView className="flex-1 bg-brume-50"><ScrollView contentContainerClassName="gap-5 px-5 pb-10 pt-4">
    <Pressable onPress={() => router.back()}><Text className="font-bold text-menthe-700">{t("profil.retour")}</Text></Pressable>
    <View className="gap-2"><Text className="text-3xl font-black text-nuit-900">{t("abonnement.titre")}</Text><Text className="text-base text-brume-600">{t("abonnement.description")}</Text></View>
    {statut ? <View className="rounded-lg bg-menthe-100 p-4"><Text className="font-bold text-menthe-700">{t(`abonnement.statuts.${statut.statut}`)}</Text>{statut.cacheValideJusqua ? <Text className="mt-1 text-sm text-brume-600">{t("abonnement.horsLigne", { date: new Date(statut.cacheValideJusqua).toLocaleString("fr-CH") })}</Text> : null}</View> : null}
    <View className="gap-2 rounded-lg bg-white p-4"><Text className="text-lg font-extrabold text-nuit-900">{t("abonnement.comparaisonTitre")}</Text>{["objectifs", "statistiques", "missions", "historique"].map((cle) => <Text key={cle} className="text-nuit-900">✓ {t(`abonnement.avantages.${cle}`)}</Text>)}{["ia", "automatisations", "openBanking"].map((cle) => <Text key={cle} className="text-brume-600">○ {t(`abonnement.avenir.${cle}`)} — {t("abonnement.aVenir")}</Text>)}</View>
    {chargement ? <Text className="text-brume-600">{t("etats.chargement")}</Text> : offres.length === 0 ? <View className="gap-2 rounded-lg bg-brume-100 p-4"><Text className="font-bold text-nuit-900">{t("abonnement.aucuneOffre")}</Text><Pressable onPress={actualiserOffres}><Text className="font-bold text-menthe-700">{t("etats.erreur.reessayer")}</Text></Pressable></View> : offres.map((offre) => <Pressable key={offre.identifier} disabled={Boolean(action)} onPress={() => acheter(offre)} className="rounded-lg border border-brume-200 bg-white p-4 disabled:opacity-60"><Text className="text-lg font-bold text-nuit-900">{offre.product.title}</Text><Text className="text-base font-bold text-menthe-700">{offre.product.priceString}</Text><Text className="mt-2 text-sm text-brume-600">{t("abonnement.conditions")}</Text>{action === offre.identifier ? <Text className="mt-2 text-sm text-brume-600">{t("abonnement.achatEnCours")}</Text> : null}</Pressable>)}
    <Pressable disabled={Boolean(action)} onPress={restaurer} className="rounded-lg bg-brume-100 px-4 py-4 disabled:opacity-60"><Text className="text-center font-bold text-nuit-900">{t("abonnement.restaurer")}</Text></Pressable>
    {message ? <Text accessibilityRole="alert" className="rounded-lg bg-brume-100 p-3 text-nuit-900">{message}</Text> : null}
  </ScrollView></SafeAreaView>;
}
