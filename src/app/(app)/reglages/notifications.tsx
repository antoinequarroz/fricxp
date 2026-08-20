import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  Switch,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import {
  ensureNotificationPermission,
  syncLocalNotifications,
} from "../../../lib/notifications";
import {
  getNotificationPreferences,
  setNotificationPreferences,
  type NotificationPreferences,
} from "../../../lib/preferences";

const options = [
  "weeklyReminder",
  "missionDeadline",
  "progressReached",
] as const;

export default function NotificationSettings() {
  const { t } = useTranslation();
  const [preferences, setPreferences] = useState<NotificationPreferences>();
  const [saving, setSaving] = useState<keyof NotificationPreferences>();
  const [denied, setDenied] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    void getNotificationPreferences().then(setPreferences);
  }, []);

  async function toggle(key: keyof NotificationPreferences) {
    if (!preferences || saving) return;
    const next = { ...preferences, [key]: !preferences[key] };
    setSaving(key);
    setError(false);
    try {
      if (next[key] && !Object.values(preferences).some(Boolean)) {
        const granted = await ensureNotificationPermission();
        if (!granted) {
          setDenied(true);
          return;
        }
      }
      await syncLocalNotifications(next);
      await setNotificationPreferences(next);
      setPreferences(next);
      setDenied(false);
    } catch {
      setError(true);
    } finally {
      setSaving(undefined);
    }
  }

  if (!preferences)
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-brume-50">
        <ActivityIndicator />
      </SafeAreaView>
    );
  const none = !Object.values(preferences).some(Boolean);
  return (
    <SafeAreaView className="flex-1 bg-brume-50">
      <ScrollView contentContainerClassName="gap-6 px-5 pb-10 pt-4">
        <Pressable accessibilityRole="button" onPress={() => router.back()}>
          <Text className="font-bold text-menthe-700">
            {t("settings.back")}
          </Text>
        </Pressable>
        <View className="gap-2">
          <Text className="text-3xl font-black text-nuit-900">
            {t("notifications.title")}
          </Text>
          <Text className="leading-6 text-brume-600">
            {t("notifications.description")}
          </Text>
        </View>
        {none ? (
          <Text className="rounded-lg bg-brume-100 p-4 text-brume-600">
            {t("notifications.empty")}
          </Text>
        ) : null}
        <View className="gap-3">
          {options.map((key) => (
            <View
              key={key}
              className="flex-row items-center gap-4 rounded-xl bg-white p-4"
            >
              <View className="flex-1 gap-1">
                <Text className="font-bold text-nuit-900">
                  {t(`notifications.options.${key}.title`)}
                </Text>
                <Text className="text-sm text-brume-600">
                  {t(`notifications.options.${key}.body`)}
                </Text>
              </View>
              {saving === key ? (
                <ActivityIndicator />
              ) : (
                <Switch
                  value={preferences[key]}
                  disabled={Boolean(saving)}
                  onValueChange={() => void toggle(key)}
                />
              )}
            </View>
          ))}
        </View>
        {denied ? (
          <View className="gap-3 rounded-xl bg-xp-100 p-4">
            <Text className="text-nuit-900">{t("notifications.denied")}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void Linking.openSettings()}
            >
              <Text className="font-bold text-xp-700">
                {t("notifications.openSettings")}
              </Text>
            </Pressable>
          </View>
        ) : null}
        {error ? (
          <Text accessibilityRole="alert" className="text-xp-700">
            {t("notifications.error")}
          </Text>
        ) : null}
        <Text className="text-sm leading-5 text-brume-600">
          {t("notifications.privacy")}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
