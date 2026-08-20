import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { ProgressBar } from "./progress-bar";

export function LevelCard({
  niveau,
  xpTotal,
  xpDansNiveau,
  xpPourNiveau,
  xpRestants,
}: {
  niveau: number;
  xpTotal: number;
  xpDansNiveau: number;
  xpPourNiveau: number;
  xpRestants: number;
}) {
  const { t } = useTranslation();
  const label = t("gamification.progression.jauge", {
    pourcentage: Math.round((xpDansNiveau / xpPourNiveau) * 100),
  });
  return (
    <View className="gap-4 rounded-xl bg-nuit-900 p-5">
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-1">
          <Text className="text-2xl font-black text-white">
            {t("gamification.progression.niveau", { niveau })}
          </Text>
          <Text className="text-sm text-nuit-100">
            {t("gamification.progression.xpTotal", { xp: xpTotal })}
          </Text>
        </View>
        <Text className="rounded-lg bg-xp-100 px-3 py-2 text-xl font-black text-xp-700">
          {niveau}
        </Text>
      </View>
      <ProgressBar actuel={xpDansNiveau} cible={xpPourNiveau} label={label} />
      <Text className="text-sm text-nuit-100">
        {t("gamification.progression.xpRestants", {
          xp: xpRestants,
          niveau: niveau + 1,
        })}
      </Text>
    </View>
  );
}
