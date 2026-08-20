import type { Doc } from "../../../convex/_generated/dataModel";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { formaterEcheance } from "./format";
import { ProgressBar } from "./progress-bar";

export function MissionCard({
  mission,
  enCours,
  onValider,
  onRemplacer,
}: {
  mission: Doc<"missions">;
  enCours: boolean;
  onValider: () => void;
  onRemplacer: () => void;
}) {
  const { t } = useTranslation();
  const type = t(`gamification.missions.${mission.type}`);
  const titre = t(
    `gamification.missions.definitions.${mission.definitionId}`,
    mission.definitionId,
  );
  const label = t("gamification.missions.accessibilite", {
    type,
    titre,
    actuel: mission.progression,
    cible: mission.cible,
    xp: mission.xpRecompense,
  });
  return (
    <View className="gap-4 rounded-xl border border-brume-200 bg-white p-5">
      <View className="flex-row items-center justify-between gap-3">
        <Text className="flex-1 text-xs font-bold uppercase tracking-widest text-menthe-700">
          {type}
        </Text>
        <Text className="rounded-lg bg-xp-100 px-3 py-2 font-bold text-xp-700">
          {t("gamification.commun.xp", { xp: mission.xpRecompense })}
        </Text>
      </View>
      <Text
        accessibilityLabel={label}
        className="text-xl font-black leading-7 text-nuit-900"
      >
        {titre}
      </Text>
      <View className="gap-2">
        <Text className="text-sm font-semibold text-nuit-700">
          {t("gamification.missions.progression", {
            actuel: mission.progression,
            cible: mission.cible,
          })}
        </Text>
        <ProgressBar
          actuel={mission.progression}
          cible={mission.cible}
          label={label}
        />
      </View>
      <Text className="text-sm text-brume-600">
        {t("gamification.missions.echeance", {
          date: formaterEcheance(mission.echeanceLe),
        })}
      </Text>
      {mission.source === "education" ? (
        <Pressable
          accessibilityRole="button"
          disabled={enCours}
          onPress={onValider}
          className="min-h-11 items-center justify-center rounded-lg bg-menthe-700 px-5 py-3 disabled:opacity-60"
        >
          {enCours ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="font-bold text-white">
              {t("gamification.missions.valider")}
            </Text>
          )}
        </Pressable>
      ) : null}
      <Pressable
        accessibilityRole="button"
        disabled={enCours}
        onPress={onRemplacer}
        className="min-h-11 items-center justify-center rounded-lg border border-brume-200 px-5 py-3 disabled:opacity-60"
      >
        <Text className="font-bold text-nuit-900">
          {t("gamification.missions.remplacer")}
        </Text>
      </Pressable>
    </View>
  );
}
