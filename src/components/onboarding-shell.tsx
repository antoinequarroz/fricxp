import type { PropsWithChildren } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

export function OnboardingShell({
  step,
  children,
}: PropsWithChildren<{ step: number }>) {
  const { t } = useTranslation();
  return (
    <SafeAreaView className="flex-1 bg-brume-50">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-6 px-5 pb-10 pt-4"
      >
        <View className="gap-3">
          <Text className="text-sm font-bold uppercase tracking-widest text-menthe-700">
            {t("onboarding.progression", { step, total: 5 })}
          </Text>
          <View
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 1, max: 5, now: step }}
            className="h-2 overflow-hidden rounded-full bg-brume-200"
          >
            <View
              className={`h-full rounded-full bg-menthe-500 ${["w-1/5", "w-2/5", "w-3/5", "w-4/5", "w-full"][step - 1]}`}
            />
          </View>
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
