import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";

export function StreakCard({
  courant,
  meilleur,
  activeCetteSemaine,
}: {
  courant: number;
  meilleur: number;
  activeCetteSemaine: boolean;
}) {
  const { t } = useTranslation();
  return (
    <View className="gap-2 rounded-xl bg-brume-100 p-5">
      <Text className="text-lg font-extrabold text-nuit-900">
        {t("gamification.progression.streakTitre")}
      </Text>
      <Text className="text-2xl font-black text-menthe-700">
        {t("gamification.progression.streakCourant", { semaines: courant })}
      </Text>
      <Text className="text-sm text-brume-600">
        {activeCetteSemaine
          ? t("gamification.progression.streakActif")
          : t("gamification.progression.streakInactif")}
      </Text>
      <Text className="text-sm font-semibold text-nuit-700">
        {t("gamification.progression.streakMeilleur", { semaines: meilleur })}
      </Text>
    </View>
  );
}
