import { api } from "../../../../convex/_generated/api";
import { AchievementCard } from "../../../components/gamification/achievement-card";
import { LevelCard } from "../../../components/gamification/level-card";
import { StreakCard } from "../../../components/gamification/streak-card";
import { useMutation, useQuery } from "convex/react";
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ProgressionScreen() {
  const { t } = useTranslation();
  const progression = useQuery(api.progression.obtenir);
  const synchroniser = useMutation(api.progression.synchroniserJalons);
  const synchronisationLancee = useRef(false);
  const [erreur, setErreur] = useState(false);
  const [enCours, setEnCours] = useState(false);

  const lancerSynchronisation = async () => {
    setEnCours(true);
    setErreur(false);
    try {
      await synchroniser({});
    } catch {
      setErreur(true);
    } finally {
      setEnCours(false);
    }
  };

  useEffect(() => {
    if (synchronisationLancee.current) return;
    synchronisationLancee.current = true;
    void lancerSynchronisation();
    // La mutation est stable dans Convex ; une synchronisation par montage suffit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-brume-50">
      <ScrollView contentContainerClassName="gap-6 px-5 pb-10 pt-4">
        <Pressable
          accessibilityRole="button"
          onPress={() => router.back()}
          className="min-h-11 self-start justify-center rounded-lg bg-brume-100 px-4 py-3"
        >
          <Text className="font-bold text-nuit-900">
            {t("gamification.commun.retour")}
          </Text>
        </Pressable>
        <View className="gap-2">
          <Text className="text-3xl font-black tracking-tight text-nuit-900">
            {t("gamification.progression.titre")}
          </Text>
          <Text className="text-base leading-6 text-brume-600">
            {t("gamification.progression.sousTitre")}
          </Text>
        </View>

        {erreur ? (
          <View
            accessibilityRole="alert"
            className="gap-3 rounded-xl border border-xp-500 bg-xp-100 p-4"
          >
            <Text className="text-nuit-900">
              {t("gamification.progression.erreur")}
            </Text>
            <Pressable
              accessibilityRole="button"
              disabled={enCours}
              onPress={() => void lancerSynchronisation()}
              className="min-h-11 self-start justify-center rounded-lg bg-nuit-900 px-4 py-3 disabled:opacity-60"
            >
              <Text className="font-bold text-white">
                {t("gamification.commun.reessayer")}
              </Text>
            </Pressable>
          </View>
        ) : null}

        {progression === undefined ? (
          <View className="items-center gap-3 py-16">
            <ActivityIndicator />
            <Text className="text-brume-600">{t("etats.chargement")}</Text>
          </View>
        ) : (
          <>
            <LevelCard
              niveau={progression.level}
              xpTotal={progression.totalXp}
              xpDansNiveau={progression.xpIntoLevel}
              xpPourNiveau={progression.xpForNextLevel}
              xpRestants={progression.xpRemaining}
            />
            {progression.totalXp === 0 ? (
              <Text className="rounded-lg bg-brume-100 p-4 text-brume-600">
                {t("gamification.progression.vide")}
              </Text>
            ) : null}
            <StreakCard {...progression.streak} />
            <View className="gap-3">
              <Text className="text-xl font-extrabold text-nuit-900">
                {t("gamification.progression.achievementsTitre")}
              </Text>
              <View className="flex-row flex-wrap gap-3">
                {progression.achievements.map((achievement) => (
                  <View key={achievement.type} className="w-[48%]">
                    <AchievementCard {...achievement} />
                  </View>
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
