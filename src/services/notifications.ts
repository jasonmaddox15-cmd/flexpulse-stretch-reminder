import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getStretchPromptByIndex } from '../constants/stretches';
import {
  NotificationSyncResult,
  PermissionState,
  ReminderSettings,
} from '../types';
import {
  generateDailySlots,
  getUpcomingOccurrences,
  isPausedAt,
  MAX_IOS_SAFE_NOTIFICATIONS,
} from '../utils/schedule';

export const STRETCH_CHANNEL_ID = 'stretch-reminders';
export const STRETCH_CATEGORY_ID = 'stretch-reminder';
export const ACTION_MARK_DONE = 'MARK_DONE';
export const ACTION_SNOOZE_10 = 'SNOOZE_10';

let handlerConfigured = false;

export function configureNotifications(): void {
  if (handlerConfigured || Platform.OS === 'web') return;
  handlerConfigured = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function setupNotificationCategoriesAndChannel(): Promise<void> {
  if (Platform.OS === 'web') return;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(STRETCH_CHANNEL_ID, {
      name: 'Hip PT & Shoulder Reminders',
      description: '3–5 minute daytime hip labral PT and shoulder mobility reminders every 45 minutes',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 200, 120, 200],
      lightColor: '#1B6B56',
      sound: 'default',
    });
  }

  await Notifications.setNotificationCategoryAsync(STRETCH_CATEGORY_ID, [
    {
      identifier: ACTION_MARK_DONE,
      buttonTitle: 'Done Stretching ✓',
      options: { opensAppToForeground: true },
    },
    {
      identifier: ACTION_SNOOZE_10,
      buttonTitle: 'Snooze 10m',
      options: { opensAppToForeground: false },
    },
  ]);
}

export async function getNotificationPermissionStatus(): Promise<PermissionState> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    if (Notification.permission === 'granted') return 'granted';
    if (Notification.permission === 'denied') return 'denied';
    return 'undetermined';
  }

  const perms = await Notifications.getPermissionsAsync();
  if (perms.granted) return 'granted';
  if (perms.canAskAgain) return 'undetermined';
  return 'denied';
}

export async function requestNotificationPermissions(): Promise<PermissionState> {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    const result = await Notification.requestPermission();
    if (result === 'granted') return 'granted';
    if (result === 'denied') return 'denied';
    return 'undetermined';
  }

  await setupNotificationCategoriesAndChannel();
  const perms = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowSound: true,
      allowBadge: false,
    },
  });

  if (perms.granted) return 'granted';
  if (perms.canAskAgain) return 'undetermined';
  return 'denied';
}

/**
 * Cancels previous stretch reminders and schedules fresh native local notifications
 * matching the user's daytime window, interval, weekdays, and pause state.
 *
 * Strategy:
 * - All 7 days active & not paused: recurring DAILY triggers (19 notifications for 7 AM–9 PM @ 45m)
 * - Subset of weekdays & slots * days <= 60 & not paused: recurring WEEKLY triggers
 * - Otherwise (e.g., paused for rest of today or >60 weekly slots): up to 60 concrete DATE triggers
 */
export async function syncScheduledNotifications(
  settings: ReminderSettings
): Promise<NotificationSyncResult> {
  const permissionStatus = await getNotificationPermissionStatus();

  if (Platform.OS === 'web') {
    const slots = settings.enabled
      ? generateDailySlots(
          settings.startMinutes,
          settings.endMinutes,
          settings.intervalMinutes
        )
      : [];
    return {
      scheduledCount: slots.length,
      strategy: settings.enabled ? 'web-fallback' : 'none',
      permissionStatus,
    };
  }

  await setupNotificationCategoriesAndChannel();
  await Notifications.cancelAllScheduledNotificationsAsync();

  if (
    !settings.enabled ||
    settings.activeDays.length === 0 ||
    permissionStatus !== 'granted'
  ) {
    return {
      scheduledCount: 0,
      strategy: 'none',
      permissionStatus,
    };
  }

  const now = new Date();
  const paused = isPausedAt(settings, now);
  const slots = generateDailySlots(
    settings.startMinutes,
    settings.endMinutes,
    settings.intervalMinutes
  );

  if (slots.length === 0) {
    return {
      scheduledCount: 0,
      strategy: 'none',
      permissionStatus,
    };
  }

  const soundValue: boolean | string = settings.soundEnabled ? 'default' : false;
  let scheduledCount = 0;

  // Re-attach an active snooze notification if one is still in the future
  if (settings.snoozedUntilIso) {
    const snoozeDate = new Date(settings.snoozedUntilIso);
    if (!Number.isNaN(snoozeDate.getTime()) && snoozeDate.getTime() > now.getTime() + 5000) {
      const prompt = getStretchPromptByIndex(0);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Snoozed Stretch Reminder',
          body: prompt.notificationBody,
          sound: soundValue,
          categoryIdentifier: STRETCH_CATEGORY_ID,
          data: { type: 'snooze', stretchTitle: prompt.title },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: snoozeDate,
          channelId: STRETCH_CHANNEL_ID,
        },
      });
      scheduledCount += 1;
    }
  }

  const maxRegularSlots = MAX_IOS_SAFE_NOTIFICATIONS - scheduledCount;

  // Strategy 1: All 7 days active & not paused -> clean repeating DAILY triggers
  if (!paused && settings.activeDays.length === 7 && slots.length <= maxRegularSlots) {
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const prompt = getStretchPromptByIndex(i);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `Time to Stretch • ${prompt.title}`,
          body: prompt.notificationBody,
          sound: soundValue,
          categoryIdentifier: STRETCH_CATEGORY_ID,
          data: { type: 'scheduled', stretchTitle: prompt.title },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: slot.hour,
          minute: slot.minute,
          channelId: STRETCH_CHANNEL_ID,
        },
      });
      scheduledCount += 1;
    }

    return {
      scheduledCount,
      strategy: 'daily',
      permissionStatus,
    };
  }

  // Strategy 2: Specific weekdays & total combinations fit under iOS 64-limit -> WEEKLY triggers
  if (
    !paused &&
    slots.length * settings.activeDays.length <= maxRegularSlots
  ) {
    let promptCursor = 0;
    for (const day of settings.activeDays) {
      // Expo WeeklyTriggerInput uses 1 = Sunday .. 7 = Saturday
      const expoWeekday = day + 1;
      for (const slot of slots) {
        const prompt = getStretchPromptByIndex(promptCursor++);
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `Time to Stretch • ${prompt.title}`,
            body: prompt.notificationBody,
            sound: soundValue,
            categoryIdentifier: STRETCH_CATEGORY_ID,
            data: { type: 'scheduled', stretchTitle: prompt.title },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: expoWeekday,
            hour: slot.hour,
            minute: slot.minute,
            channelId: STRETCH_CHANNEL_ID,
          },
        });
        scheduledCount += 1;
      }
    }

    return {
      scheduledCount,
      strategy: 'weekly',
      permissionStatus,
    };
  }

  // Strategy 3: Paused for rest of today or dense custom weekday schedule -> rolling DATE queue
  const upcomingDates = getUpcomingOccurrences(settings, now, maxRegularSlots);
  for (let i = 0; i < upcomingDates.length; i++) {
    const prompt = getStretchPromptByIndex(i);
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Time to Stretch • ${prompt.title}`,
        body: prompt.notificationBody,
        sound: soundValue,
        categoryIdentifier: STRETCH_CATEGORY_ID,
        data: { type: 'scheduled', stretchTitle: prompt.title },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: upcomingDates[i],
        channelId: STRETCH_CHANNEL_ID,
      },
    });
    scheduledCount += 1;
  }

  return {
    scheduledCount,
    strategy: 'date-queue',
    permissionStatus,
  };
}

export async function scheduleSnoozeNotification(
  minutes: number,
  soundEnabled: boolean
): Promise<Date> {
  const target = new Date(Date.now() + minutes * 60 * 1000);
  const prompt = getStretchPromptByIndex(Math.floor(Math.random() * 8));

  if (Platform.OS === 'web') {
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      setTimeout(() => {
        new Notification(`Time to Stretch • ${prompt.title}`, {
          body: prompt.notificationBody,
        });
      }, minutes * 60 * 1000);
    }
    return target;
  }

  await setupNotificationCategoriesAndChannel();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `Snoozed Stretch • ${prompt.title}`,
      body: prompt.notificationBody,
      sound: soundEnabled ? 'default' : false,
      categoryIdentifier: STRETCH_CATEGORY_ID,
      data: { type: 'snooze', stretchTitle: prompt.title },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: Math.max(60, Math.round(minutes * 60)),
      repeats: false,
      channelId: STRETCH_CHANNEL_ID,
    },
  });

  return target;
}

export async function sendTestNotification(soundEnabled: boolean): Promise<boolean> {
  const prompt = getStretchPromptByIndex(0);

  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      let perm = Notification.permission;
      if (perm === 'default') {
        perm = await Notification.requestPermission();
      }
      if (perm === 'granted') {
        setTimeout(() => {
          new Notification(`Test Stretch Alert • ${prompt.title}`, {
            body: prompt.notificationBody,
          });
        }, 2500);
        return true;
      }
    }
    return false;
  }

  const perm = await requestNotificationPermissions();
  if (perm !== 'granted') return false;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: `Time to Stretch • ${prompt.title}`,
      body: prompt.notificationBody,
      sound: soundEnabled ? 'default' : false,
      categoryIdentifier: STRETCH_CATEGORY_ID,
      data: { type: 'test', stretchTitle: prompt.title },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 3,
      repeats: false,
      channelId: STRETCH_CHANNEL_ID,
    },
  });

  return true;
}
