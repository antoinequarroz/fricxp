import { api } from "../../../../convex/_generated/api";
import { formatMinor } from "../../../components/finance/format";
import { useQuery } from "convex/react";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Statistiques() {
  const { t } = useTranslation();
  const dashboard = useQuery(api.dashboard.obtenir);

  return (
    <SafeAreaView className="flex-1 bg-brume-50">
      <ScrollView contentContainerClassName="gap-6 px-5 pb-10 pt-4">
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          className="min-h-11 self-start justify-center px-2"
        >
          <Text className="font-bold text-menthe-700">
            {t("profil.retour")}
          </Text>
        </Pressable>
        <Text className="text-3xl font-black text-nuit-900">
          {t("dashboard.stats.titre")}
        </Text>
        {dashboard === undefined ? (
          <ActivityIndicator accessibilityLabel={t("etats.chargement")} />
        ) : (
          <>
            <Section title={t("dashboard.stats.repartition")}>
              {dashboard.statistiques.depensesParCategorie.length === 0 ? (
                <Empty />
              ) : (
                dashboard.statistiques.depensesParCategorie.map((item) => (
                  <Row
                    key={item.categorie}
                    label={item.categorie}
                    value={formatMinor(item.montantMineur, dashboard.devise)}
                  />
                ))
              )}
            </Section>
            <Section title={t("dashboard.stats.evolution")}>
              {dashboard.statistiques.historique.map((item) => (
                <View
                  key={item.mois}
                  className="gap-1 border-b border-brume-200 py-3"
                >
                  <Text className="font-bold text-nuit-900">{item.mois}</Text>
                  <Text className="text-brume-600">
                    {t("dashboard.stats.moisValeurs", {
                      revenus: formatMinor(
                        item.revenusMineurs,
                        dashboard.devise,
                      ),
                      depenses: formatMinor(
                        item.depensesMineures,
                        dashboard.devise,
                      ),
                    })}
                  </Text>
                </View>
              ))}
            </Section>
            <Section title={t("dashboard.stats.tauxEpargne")}>
              <Text className="text-2xl font-black text-nuit-900">
                {dashboard.statistiques.tauxEpargne === null
                  ? t("dashboard.stats.indisponible")
                  : t("dashboard.stats.pourcentage", {
                      valeur: dashboard.statistiques.tauxEpargne,
                    })}
              </Text>
              <Text className="text-sm text-brume-600">
                {t("dashboard.stats.explication", {
                  revenus: formatMinor(
                    dashboard.statistiques.donneesUtilisees.revenusMineurs,
                    dashboard.devise,
                  ),
                  depenses: formatMinor(
                    dashboard.statistiques.donneesUtilisees.depensesMineures,
                    dashboard.devise,
                  ),
                })}
              </Text>
            </Section>
            <Section title={t("dashboard.stats.patrimoine")}>
              {dashboard.patrimoine.historique.length === 0 ? (
                <Empty />
              ) : (
                dashboard.patrimoine.historique.map((item) => (
                  <Row
                    key={item.mois}
                    label={item.mois}
                    value={formatMinor(item.netMineur, dashboard.devise)}
                  />
                ))
              )}
            </Section>
            <Text className="text-sm text-brume-600">
              {t("dashboard.stats.avertissement")}
            </Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View className="gap-3 rounded-xl bg-white p-5">
      <Text className="text-xl font-extrabold text-nuit-900">{title}</Text>
      {children}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View
      accessible
      accessibilityLabel={`${label}. ${value}`}
      className="min-h-11 flex-row items-center justify-between gap-3"
    >
      <Text className="flex-1 text-nuit-900">{label}</Text>
      <Text className="font-bold text-nuit-900">{value}</Text>
    </View>
  );
}

function Empty() {
  const { t } = useTranslation();
  return <Text className="text-brume-600">{t("dashboard.stats.vide")}</Text>;
}
