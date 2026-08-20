import type { Doc } from "../../../convex/_generated/dataModel";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";

type TypeAchievement = Doc<"achievements">["type"];

export function AchievementCard({
  type,
  acquis,
}: {
  type: TypeAchievement;
  acquis: Doc<"achievements"> | null;
}) {
  const { t } = useTranslation();
  return (
    <View
      accessible
      accessibilityLabel={`${t(`gamification.progression.achievements.${type}`)}. ${t(
        acquis
          ? "gamification.progression.acquis"
          : "gamification.progression.aDecouvrir",
      )}`}
      className={`min-h-32 flex-1 gap-3 rounded-xl border p-4 ${
        acquis ? "border-menthe-500 bg-menthe-100" : "border-brume-200 bg-white"
      }`}
    >
      <Text className="text-2xl" accessibilityElementsHidden>
        {acquis ? "✓" : "○"}
      </Text>
      <Text className="font-extrabold text-nuit-900">
        {t(`gamification.progression.achievements.${type}`)}
      </Text>
      <Text className="text-sm text-brume-600">
        {t(
          acquis
            ? "gamification.progression.acquis"
            : "gamification.progression.aDecouvrir",
        )}
      </Text>
    </View>
  );
}
