import { api } from "../../../convex/_generated/api";
import { useQuery } from "convex/react";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { formatMinor } from "../finance/format";

export function DashboardSummary() {
  const { t } = useTranslation();
  const dashboard = useQuery(api.dashboard.obtenir);

  if (dashboard === undefined) {
    return (
      <View className="min-h-40 items-center justify-center rounded-xl bg-brume-100">
        <ActivityIndicator accessibilityLabel={t("etats.chargement")} />
      </View>
    );
  }

  return (
    <View className="gap-4">
      <View className="flex-row items-center justify-between gap-3">
        <Text className="text-xl font-extrabold text-nuit-900">
          {t("dashboard.resume.titre")}
        </Text>
        <Text className="text-xs text-brume-600">
          {t("dashboard.actualise", {
            date: new Intl.DateTimeFormat("fr-CH", {
              dateStyle: "short",
              timeStyle: "short",
            }).format(dashboard.actualiseLe),
          })}
        </Text>
      </View>
      {dashboard.vide ? (
        <View className="gap-3 rounded-xl bg-brume-100 p-5">
          <Text className="text-lg font-black text-nuit-900">
            {t("dashboard.vide.titre")}
          </Text>
          <Text className="text-brume-600">{t("dashboard.vide.corps")}</Text>
        </View>
      ) : null}
      <View className="flex-row flex-wrap gap-3">
        <SummaryCard
          label={t("dashboard.resume.budget")}
          value={
            dashboard.budget.renseigne
              ? t("dashboard.resume.budgetValeur", {
                  depense: formatMinor(
                    dashboard.budget.depenseMineure,
                    dashboard.devise,
                  ),
                  plafond: formatMinor(
                    dashboard.budget.plafondMineur,
                    dashboard.devise,
                  ),
                })
              : t("dashboard.nonRenseigne")
          }
        />
        <SummaryCard
          label={t("dashboard.resume.objectif")}
          value={
            dashboard.objectif
              ? `${dashboard.objectif.nom} · ${formatMinor(dashboard.objectif.atteintMineur, dashboard.devise)} / ${formatMinor(dashboard.objectif.cibleMineure, dashboard.devise)}`
              : t("dashboard.nonRenseigne")
          }
        />
        <SummaryCard
          label={t("dashboard.resume.patrimoine")}
          value={
            dashboard.patrimoine.renseigne
              ? formatMinor(dashboard.patrimoine.netMineur, dashboard.devise)
              : t("dashboard.nonRenseigne")
          }
        />
        <SummaryCard
          label={t("dashboard.resume.niveau")}
          value={t("dashboard.resume.niveauValeur", {
            niveau: dashboard.niveau.level,
          })}
        />
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push("/(app)/statistiques")}
        className="min-h-11 items-center justify-center rounded-lg bg-menthe-700 px-4 py-3"
      >
        <Text className="font-bold text-white">
          {t("dashboard.statistiques")}
        </Text>
      </Pressable>
    </View>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <View
      accessible
      accessibilityLabel={`${label}. ${value}`}
      className="min-h-24 w-[48%] gap-2 rounded-xl border border-brume-200 bg-white p-4"
    >
      <Text className="text-xs font-bold uppercase tracking-wider text-brume-600">
        {label}
      </Text>
      <Text className="font-black text-nuit-900">{value}</Text>
    </View>
  );
}
