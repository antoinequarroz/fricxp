import { DashboardGamification } from "../../components/gamification/dashboard-gamification";
import { DashboardSummary } from "../../components/dashboard/dashboard-summary";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const raccourcis = [
  ["transactions", "/(app)/transactions"],
  ["budgets", "/(app)/budgets"],
  ["objectifs", "/(app)/objectifs"],
  ["patrimoine", "/(app)/patrimoine"],
] as const;

export default function Accueil() {
  const { t } = useTranslation();
  return (
    <SafeAreaView className="flex-1 bg-brume-50">
      <ScrollView contentContainerClassName="gap-6 px-5 pb-10 pt-4">
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1 gap-1">
            <Text className="text-sm font-semibold uppercase tracking-widest text-menthe-700">
              {t("accueil.salutation")}
            </Text>
            <Text className="text-3xl font-black tracking-tight text-nuit-900">
              {t("accueil.titre")}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(app)/reglages/profil")}
            className="min-h-11 justify-center rounded-lg bg-brume-100 px-4 py-3"
          >
            <Text className="font-bold text-nuit-900">
              {t("profil.ouvrir")}
            </Text>
          </Pressable>
        </View>
        <View className="flex-row flex-wrap gap-3">
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(app)/reglages/notifications")}
            className="min-h-11 justify-center rounded-lg bg-brume-100 px-4 py-3"
          >
            <Text className="font-bold text-nuit-900">
              {t("settings.notifications")}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(app)/reglages/support")}
            className="min-h-11 justify-center rounded-lg bg-brume-100 px-4 py-3"
          >
            <Text className="font-bold text-nuit-900">
              {t("settings.support")}
            </Text>
          </Pressable>
        </View>
        <DashboardGamification />
        <DashboardSummary />
        <View className="gap-3">
          <Text className="text-xl font-extrabold text-nuit-900">
            {t("gamification.dashboard.raccourcis")}
          </Text>
          <View className="flex-row flex-wrap gap-3">
            {raccourcis.map(([cle, href]) => (
              <Pressable
                key={cle}
                accessibilityRole="button"
                onPress={() => router.push(href)}
                className="min-h-14 w-[48%] justify-center rounded-lg bg-brume-100 px-4 py-3"
              >
                <Text className="font-bold text-nuit-900">
                  {t(`gamification.dashboard.${cle}`)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
