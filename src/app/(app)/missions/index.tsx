import { api } from "../../../../convex/_generated/api";
import { MissionCard } from "../../../components/gamification/mission-card";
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

export default function MissionsScreen() {
  const { t } = useTranslation();
  const missions = useQuery(api.missions.listerActives);
  const actualiser = useMutation(api.missions.actualiser);
  const validerEducation = useMutation(api.missions.validerEducation);
  const remplacer = useMutation(api.missions.remplacer);
  const initialisationLancee = useRef(false);
  const [action, setAction] = useState<string | null>(null);
  const [erreur, setErreur] = useState(false);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  const lancer = async (cle: string, operation: () => Promise<unknown>) => {
    setAction(cle);
    setErreur(false);
    setConfirmation(null);
    try {
      await operation();
    } catch {
      setErreur(true);
    } finally {
      setAction(null);
    }
  };

  useEffect(() => {
    if (initialisationLancee.current) return;
    initialisationLancee.current = true;
    void lancer("actualiser", () => actualiser({}));
    // La mutation est stable dans Convex ; une initialisation par montage suffit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-brume-50">
      <ScrollView contentContainerClassName="gap-6 px-5 pb-10 pt-4">
        <View className="gap-2">
          <Text className="text-3xl font-black tracking-tight text-nuit-900">
            {t("gamification.missions.titre")}
          </Text>
          <Text className="text-base leading-6 text-brume-600">
            {t("gamification.missions.sousTitre")}
          </Text>
        </View>

        <View className="flex-row flex-wrap gap-3">
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(app)/progression")}
            className="min-h-11 justify-center rounded-lg bg-nuit-900 px-4 py-3"
          >
            <Text className="font-bold text-white">
              {t("gamification.missions.ouvrirProgression")}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={action !== null}
            onPress={() => void lancer("actualiser", () => actualiser({}))}
            className="min-h-11 flex-row items-center justify-center gap-2 rounded-lg bg-brume-100 px-4 py-3 disabled:opacity-60"
          >
            {action === "actualiser" ? <ActivityIndicator /> : null}
            <Text className="font-bold text-nuit-900">
              {action === "actualiser"
                ? t("gamification.missions.actualisation")
                : t("gamification.missions.actualiser")}
            </Text>
          </Pressable>
        </View>

        {erreur ? (
          <View
            accessibilityRole="alert"
            className="gap-3 rounded-xl border border-xp-500 bg-xp-100 p-4"
          >
            <Text className="text-nuit-900">
              {t("gamification.missions.erreur")}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void lancer("actualiser", () => actualiser({}))}
              className="min-h-11 self-start justify-center rounded-lg bg-nuit-900 px-4 py-3"
            >
              <Text className="font-bold text-white">
                {t("gamification.commun.reessayer")}
              </Text>
            </Pressable>
          </View>
        ) : null}
        {confirmation ? (
          <Text
            accessibilityRole="alert"
            className="rounded-lg bg-menthe-100 p-4 font-semibold text-menthe-700"
          >
            {confirmation}
          </Text>
        ) : null}

        {missions === undefined ? (
          <View className="items-center gap-3 py-16">
            <ActivityIndicator />
            <Text className="text-brume-600">{t("etats.chargement")}</Text>
          </View>
        ) : missions.length === 0 ? (
          <View className="items-center gap-2 rounded-xl bg-brume-100 px-6 py-12">
            <Text className="text-center text-xl font-extrabold text-nuit-900">
              {t("gamification.missions.videTitre")}
            </Text>
            <Text className="text-center leading-6 text-brume-600">
              {t("gamification.missions.videCorps")}
            </Text>
          </View>
        ) : (
          <View className="gap-4">
            {missions.map((mission) => (
              <MissionCard
                key={mission._id}
                mission={mission}
                enCours={action === mission._id}
                onValider={() =>
                  void lancer(mission._id, async () => {
                    await validerEducation({ missionId: mission._id });
                    setConfirmation(
                      t("gamification.missions.validationConfirmee"),
                    );
                  })
                }
                onRemplacer={() =>
                  void lancer(mission._id, async () => {
                    await remplacer({ missionId: mission._id });
                    setConfirmation(
                      t("gamification.missions.remplacementConfirme"),
                    );
                  })
                }
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
