import { useState } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import { useMutation } from "convex/react";
import { useTranslation } from "react-i18next";
import { api } from "../../../convex/_generated/api";
import { AuthButton } from "../../components/auth/auth-button";
import { OnboardingShell } from "../../components/onboarding-shell";

export default function Resultat() {
  const { t } = useTranslation();
  const finish = useMutation(api.onboarding.terminer);
  const [level, setLevel] = useState<number>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function reveal() {
    setLoading(true);
    setError(undefined);
    try {
      const result = await finish();
      setLevel(result.niveau);
    } catch {
      setError(t("onboarding.resultat.erreur"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <OnboardingShell step={5}>
      <View className="gap-4">
        <Text className="text-3xl font-black text-nuit-900">
          {t("onboarding.resultat.titre")}
        </Text>
        <Text className="text-base leading-6 text-brume-600">
          {t("onboarding.resultat.description")}
        </Text>
        {level === undefined ? (
          <AuthButton
            label={t("onboarding.resultat.reveler")}
            loading={loading}
            onPress={reveal}
          />
        ) : (
          <>
            <View className="items-center gap-2 rounded-xl bg-nuit-900 p-6">
              <Text className="text-sm font-bold uppercase tracking-widest text-nuit-100">
                {t("niveau.libelle")}
              </Text>
              <Text className="text-5xl font-black text-white">{level}</Text>
              <Text className="text-center text-sm leading-5 text-nuit-100">
                {t("onboarding.resultat.encouragement")}
              </Text>
            </View>
            <View className="gap-3">
              <Text className="text-xl font-black text-nuit-900">
                {t("onboarding.resultat.missions")}
              </Text>
              {["transaction", "budget", "objectif"].map((mission) => (
                <View
                  key={mission}
                  className="rounded-lg border border-brume-200 bg-white p-4"
                >
                  <Text className="font-bold text-nuit-900">
                    {t(`onboarding.resultat.${mission}`)}
                  </Text>
                </View>
              ))}
            </View>
            <AuthButton
              label={t("onboarding.resultat.dashboard")}
              onPress={() => router.replace("/(app)")}
            />
          </>
        )}
        {error ? (
          <Text accessibilityRole="alert" className="text-sm text-xp-700">
            {error}
          </Text>
        ) : null}
      </View>
    </OnboardingShell>
  );
}
