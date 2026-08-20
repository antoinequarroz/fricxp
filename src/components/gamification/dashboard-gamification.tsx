import { api } from "../../../convex/_generated/api";
import { useQuery } from "convex/react";
import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { LevelCard } from "./level-card";
import { ProgressBar } from "./progress-bar";

export function DashboardGamification() {
  const { t } = useTranslation();
  const progression = useQuery(api.progression.obtenir);
  const missions = useQuery(api.missions.listerActives);
  if (progression === undefined || missions === undefined) {
    return (
      <View className="items-center gap-3 rounded-xl bg-brume-100 py-10">
        <ActivityIndicator />
        <Text className="text-brume-600">{t("etats.chargement")}</Text>
      </View>
    );
  }
  const mission = missions[0];
  return (
    <View className="gap-5">
      <LevelCard
        niveau={progression.level}
        xpTotal={progression.totalXp}
        xpDansNiveau={progression.xpIntoLevel}
        xpPourNiveau={progression.xpForNextLevel}
        xpRestants={progression.xpRemaining}
      />
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push("/(app)/progression")}
        className="min-h-11 items-center justify-center rounded-lg bg-brume-100 px-4 py-3"
      >
        <Text className="font-bold text-nuit-900">
          {t("gamification.dashboard.progression")}
        </Text>
      </Pressable>
      {mission ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/(app)/missions")}
          className="gap-3 rounded-xl border border-brume-200 bg-white p-5"
        >
          <View className="flex-row items-center justify-between gap-3">
            <Text className="flex-1 text-xs font-bold uppercase tracking-widest text-menthe-700">
              {t(`gamification.missions.${mission.type}`)}
            </Text>
            <Text className="rounded-lg bg-xp-100 px-3 py-2 font-bold text-xp-700">
              {t("gamification.commun.xp", { xp: mission.xpRecompense })}
            </Text>
          </View>
          <Text className="text-xl font-black text-nuit-900">
            {t(
              `gamification.missions.definitions.${mission.definitionId}`,
              mission.definitionId,
            )}
          </Text>
          <ProgressBar
            actuel={mission.progression}
            cible={mission.cible}
            label={t("gamification.missions.progression", {
              actuel: mission.progression,
              cible: mission.cible,
            })}
          />
          <Text className="font-bold text-menthe-700">
            {t("gamification.dashboard.missions")}
          </Text>
        </Pressable>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push("/(app)/missions")}
          className="min-h-24 items-center justify-center rounded-xl bg-brume-100 p-5"
        >
          <Text className="text-center text-brume-600">
            {t("gamification.dashboard.aucuneMission")}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
