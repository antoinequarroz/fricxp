import * as Notifications from "expo-notifications";
import type { NotificationPreferences } from "./preferences";
import { SAFE_NOTIFICATION_COPY } from "./notification-content";

export async function ensureNotificationPermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function syncLocalNotifications(
  preferences: NotificationPreferences,
) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!preferences.weeklyReminder) return;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: SAFE_NOTIFICATION_COPY.weeklyReminder.title,
      body: SAFE_NOTIFICATION_COPY.weeklyReminder.body,
      data: { url: SAFE_NOTIFICATION_COPY.weeklyReminder.url },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      weekday: 2,
      hour: 18,
      minute: 0,
    },
  });
}
