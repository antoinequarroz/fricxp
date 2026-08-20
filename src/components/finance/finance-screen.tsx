import type { PropsWithChildren, ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";

export function FinanceScreen({
  title,
  action,
  children,
}: PropsWithChildren<{ title: string; action?: ReactNode }>) {
  return (
    <SafeAreaView className="flex-1 bg-brume-50">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-5 px-5 pb-12 pt-4"
      >
        <View className="flex-row items-center justify-between gap-4">
          <Text
            accessibilityRole="header"
            className="flex-1 text-3xl font-black text-nuit-900"
          >
            {title}
          </Text>
          {action}
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function FinanceLoading() {
  const { t } = useTranslation();
  return (
    <View accessibilityLiveRegion="polite" className="items-center gap-3 py-16">
      <ActivityIndicator />
      <Text className="text-brume-600">{t("finance.common.loading")}</Text>
    </View>
  );
}

export function FinanceEmpty({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <View className="items-center gap-3 rounded-xl border border-brume-200 bg-white px-6 py-10">
      <Text className="text-center text-xl font-bold text-nuit-900">
        {title}
      </Text>
      <Text className="text-center leading-6 text-brume-600">{body}</Text>
      {action}
    </View>
  );
}

export function FinanceError({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  const { t } = useTranslation();
  return (
    <View accessibilityRole="alert" className="gap-3 rounded-lg bg-xp-100 p-4">
      <Text className="font-semibold text-nuit-900">{message}</Text>
      {retry ? (
        <Pressable
          accessibilityRole="button"
          onPress={retry}
          className="self-start rounded-lg bg-nuit-900 px-4 py-3"
        >
          <Text className="font-bold text-white">
            {t("finance.common.retry")}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function OfflineNotice({ visible }: { visible: boolean }) {
  const { t } = useTranslation();
  if (!visible) return null;
  return (
    <View accessibilityRole="alert" className="rounded-lg bg-brume-100 p-3">
      <Text className="text-sm text-brume-600">
        {t("finance.common.offline")}
      </Text>
    </View>
  );
}

export function FinanceForbidden() {
  const { t } = useTranslation();
  return (
    <View className="items-center gap-2 px-8 py-16">
      <Text className="text-lg font-bold text-nuit-900">
        {t("finance.common.forbiddenTitle")}
      </Text>
      <Text className="text-center text-brume-600">
        {t("finance.common.forbiddenBody")}
      </Text>
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`items-center rounded-lg px-5 py-4 ${disabled ? "bg-brume-200" : "bg-menthe-700 active:bg-menthe-900"}`}
    >
      <Text
        className={`font-bold ${disabled ? "text-brume-600" : "text-white"}`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
