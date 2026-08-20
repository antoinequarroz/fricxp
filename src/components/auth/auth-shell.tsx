import type { PropsWithChildren } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

export function AuthShell({
  title,
  description,
  children,
}: PropsWithChildren<{ title: string; description: string }>) {
  const { t } = useTranslation();
  return (
    <SafeAreaView className="flex-1 bg-brume-50">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="flex-grow justify-center px-5 py-10"
      >
        <View className="gap-8">
          <View className="gap-3">
            <Text className="text-sm font-bold uppercase tracking-widest text-menthe-700">
              {t("app.nom")}
            </Text>
            <Text className="text-3xl font-black tracking-tight text-nuit-900">
              {title}
            </Text>
            <Text className="text-base leading-6 text-brume-600">
              {description}
            </Text>
          </View>
          {children}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
