import * as SecureStore from "expo-secure-store";

export type NotificationPreferences = {
  weeklyReminder: boolean;
  missionDeadline: boolean;
  progressReached: boolean;
};

const NOTIFICATIONS_KEY = "preferences.notifications.v1";
const ANALYTICS_KEY = "preferences.analytics.v1";

export const defaultNotificationPreferences: NotificationPreferences = {
  weeklyReminder: false,
  missionDeadline: false,
  progressReached: false,
};

export async function getNotificationPreferences() {
  const stored = await SecureStore.getItemAsync(NOTIFICATIONS_KEY);
  if (!stored) return defaultNotificationPreferences;
  try {
    return { ...defaultNotificationPreferences, ...JSON.parse(stored) };
  } catch {
    return defaultNotificationPreferences;
  }
}

export async function setNotificationPreferences(
  value: NotificationPreferences,
) {
  await SecureStore.setItemAsync(NOTIFICATIONS_KEY, JSON.stringify(value));
}

export async function getAnalyticsEnabled() {
  return (await SecureStore.getItemAsync(ANALYTICS_KEY)) !== "false";
}

export async function setAnalyticsEnabled(enabled: boolean) {
  await SecureStore.setItemAsync(ANALYTICS_KEY, String(enabled));
}
