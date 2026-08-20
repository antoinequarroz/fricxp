import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Share,
  Switch,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import {
  getAnalyticsEnabled,
  setAnalyticsEnabled,
} from "../../../lib/preferences";
import { formatTechnicalSupportInfo } from "../../../lib/support";

const TECHNICAL_ID_KEY = "support.technical-id.v1";

export default function SupportSettings() {
  const { t } = useTranslation();
  const [technicalId, setTechnicalId] = useState("—");
  const [analytics, setAnalytics] = useState(true);
  const [saving, setSaving] = useState(false);
  const info = useMemo(
    () =>
      formatTechnicalSupportInfo({
        technicalId,
        appVersion: Constants.expoConfig?.version ?? "—",
        platform: Platform.OS,
        osVersion: String(Platform.Version),
      }),
    [technicalId],
  );

  useEffect(() => {
    void Promise.all([
      SecureStore.getItemAsync(TECHNICAL_ID_KEY),
      getAnalyticsEnabled(),
    ]).then(async ([stored, enabled]) => {
      const id = stored ?? `fx-${Math.random().toString(36).slice(2, 10)}`;
      if (!stored) await SecureStore.setItemAsync(TECHNICAL_ID_KEY, id);
      setTechnicalId(id);
      setAnalytics(enabled);
    });
  }, []);

  async function toggleAnalytics(value: boolean) {
    setSaving(true);
    try {
      await setAnalyticsEnabled(value);
      setAnalytics(value);
    } finally {
      setSaving(false);
    }
  }

  async function contact() {
    const subject = encodeURIComponent(t("support.mailSubject"));
    const body = encodeURIComponent(info);
    const url = `mailto:info@antoinequarroz.ch?subject=${subject}&body=${body}`;
    if (await Linking.canOpenURL(url)) await Linking.openURL(url);
    else await Share.share({ message: info });
  }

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
            {t("support.title")}
          </Text>
          <Text className="leading-6 text-brume-600">
            {t("support.description")}
          </Text>
        </View>
        <View className="gap-3 rounded-xl bg-white p-4">
          <Text className="text-lg font-extrabold text-nuit-900">
            {t("support.faqTitle")}
          </Text>
          <Text className="text-brume-600">{t("support.faqBody")}</Text>
        </View>
        <View className="gap-3 rounded-xl bg-brume-100 p-4">
          <Text className="text-lg font-extrabold text-nuit-900">
            {t("support.sharedTitle")}
          </Text>
          <Text className="text-sm text-brume-600">
            {t("support.sharedDescription")}
          </Text>
          <Text
            selectable
            className="rounded-lg bg-white p-3 font-semibold text-nuit-900"
          >
            {info}
          </Text>
          <Text className="text-sm font-semibold text-menthe-700">
            {t("support.excluded")}
          </Text>
          <View className="flex-row flex-wrap gap-3">
            <Pressable
              accessibilityRole="button"
              onPress={() => void Share.share({ message: info })}
              className="rounded-lg bg-brume-200 px-4 py-3"
            >
              <Text className="font-bold text-nuit-900">
                {t("support.copy")}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => void contact()}
              className="rounded-lg bg-nuit-900 px-4 py-3"
            >
              <Text className="font-bold text-white">
                {t("support.contact")}
              </Text>
            </Pressable>
          </View>
        </View>
        <View className="flex-row items-center gap-4 rounded-xl bg-white p-4">
          <View className="flex-1 gap-1">
            <Text className="font-bold text-nuit-900">
              {t("support.analyticsTitle")}
            </Text>
            <Text className="text-sm text-brume-600">
              {t("support.analyticsBody")}
            </Text>
          </View>
          <Switch
            value={analytics}
            disabled={saving}
            onValueChange={(value) => void toggleAnalytics(value)}
          />
        </View>
        <View className="gap-3">
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push("/(app)/reglages/confidentialite")}
          >
            <Text className="font-bold text-menthe-700">
              {t("support.privacy")}
            </Text>
          </Pressable>
          <Text className="font-bold text-nuit-900">
            {t("support.processorsTitle")}
          </Text>
          <Text className="text-sm leading-5 text-brume-600">
            {t("support.processors")}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
