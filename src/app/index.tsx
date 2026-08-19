import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

export default function Accueil() {
  const { t } = useTranslation();
  const [progressionAjoutee, setProgressionAjoutee] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-brume-50">
      <ScrollView contentContainerClassName="gap-6 px-5 pb-10 pt-4">
        <View className="flex-row items-start justify-between">
          <View className="gap-1">
            <Text className="text-sm font-semibold uppercase tracking-widest text-menthe-700">
              {t("accueil.salutation")}
            </Text>
            <Text className="text-3xl font-black tracking-tight text-nuit-900">
              {t("accueil.titre")}
            </Text>
          </View>
          <View
            accessibilityLabel={t("niveau.accessibilite", { niveau: 7 })}
            className="items-center rounded-xl bg-xp-100 px-3 py-2"
          >
            <Text className="text-xs font-bold uppercase text-xp-700">
              {t("niveau.libelle")}
            </Text>
            <Text className="text-2xl font-black text-nuit-900">7</Text>
          </View>
        </View>

        <View className="gap-4 rounded-xl bg-nuit-900 p-5">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm font-semibold text-nuit-100">
              {t("niveau.progression")}
            </Text>
            <Text className="text-sm font-bold text-white">
              {t("niveau.xp", { actuel: 1240, cible: 1500 })}
            </Text>
          </View>
          <View className="h-3 overflow-hidden rounded-full bg-nuit-700">
            <View className="h-full w-4/5 rounded-full bg-menthe-500" />
          </View>
          <Text className="text-sm leading-5 text-nuit-100">
            {t("niveau.encouragement")}
          </Text>
        </View>

        <View className="gap-3">
          <Text className="text-xl font-extrabold text-nuit-900">
            {t("mission.section")}
          </Text>
          <View className="gap-5 rounded-xl border border-brume-200 bg-white p-5">
            <View className="flex-row items-center justify-between">
              <Text className="text-xs font-bold uppercase tracking-widest text-menthe-700">
                {t("mission.type")}
              </Text>
              <Text className="rounded-lg bg-xp-100 px-2 py-1 text-xs font-bold text-xp-700">
                {t("mission.recompense", { xp: 300 })}
              </Text>
            </View>
            <View className="gap-2">
              <Text className="text-2xl font-black leading-8 text-nuit-900">
                {t("mission.titre")}
              </Text>
              <Text className="text-base leading-6 text-brume-600">
                {t("mission.description")}
              </Text>
            </View>
            <View className="gap-2">
              <View className="flex-row justify-between">
                <Text className="text-sm font-semibold text-nuit-700">
                  {t("mission.progression")}
                </Text>
                <Text className="text-sm font-bold text-nuit-900">
                  {t("mission.montant", { actuel: 145, cible: 200 })}
                </Text>
              </View>
              <View className="h-2 overflow-hidden rounded-full bg-brume-200">
                <View className="h-full w-3/4 rounded-full bg-menthe-500" />
              </View>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => setProgressionAjoutee(true)}
              className="items-center rounded-lg bg-menthe-700 px-5 py-4 active:bg-menthe-900"
            >
              <Text className="text-base font-bold text-white">
                {t("mission.action")}
              </Text>
            </Pressable>
            {progressionAjoutee ? (
              <Text
                accessibilityRole="alert"
                className="text-center text-sm font-semibold text-menthe-700"
              >
                {t("mission.confirmation")}
              </Text>
            ) : null}
          </View>
        </View>

        <View className="flex-row gap-3">
          <View className="flex-1 gap-1 rounded-lg bg-brume-100 p-4">
            <Text className="text-xs font-bold uppercase text-brume-600">
              {t("resume.epargne")}
            </Text>
            <Text className="text-xl font-black text-nuit-900">
              {t("resume.epargneValeur")}
            </Text>
          </View>
          <View className="flex-1 gap-1 rounded-lg bg-brume-100 p-4">
            <Text className="text-xs font-bold uppercase text-brume-600">
              {t("resume.streak")}
            </Text>
            <Text className="text-xl font-black text-nuit-900">
              {t("resume.streakValeur", { jours: 12 })}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
