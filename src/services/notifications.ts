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

export const STRETCH_CHANNEL_ID = 'stretch-reminders-v2';
export const STRETCH_CATEGORY_ID = 'stretch-reminder';
export const ACTION_MARK_DONE = 'MARK_DONE';
export const ACTION_SNOOZE_10 = 'SNOOZE_10';

let handlerConfigured = false;
let syncQueue: Promise<NotificationSyncResult> = Promise.resolve({
  scheduledCount: 0,
  strategy: 'none',
  permissionStatus: 'undetermined',
  exactAlarmsGranted: true,
});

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
      description:
        'Exact 45-minute daytime hip labral PT and shoulder mobility reminders',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 150, 250],
      enableVibrate: true,
      lightColor: '#1B6B56',
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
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

export async function getExactAlarmsGranted(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    const perms = await Notifications.getExactAlarmPermissionsAsync();
    return Boolean(perms.granted);
  } catch {
    return true;
  }
}

export async function requestExactAlarmPermissions(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    const current = await Notifications.getExactAlarmPermissionsAsync();
    if (current.granted) return true;
    const updated = await Notifications.requestExactAlarmPermissionsAsync();
    return Boolean(updated.granted);
  } catch {
    return false;
  }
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
 * Serializes notification resyncing so overlapping calls (e.g. bootstrap + AppState
 * returning from the system permission dialog) never cancel each other's alarms.
 */
export function syncScheduledNotifications(
  settings: ReminderSettings
): Promise<NotificationSyncResult> {
  const nextRun = syncQueue
    .catch(() => undefined)
    .then(() => runNotificationSync(settings));
  syncQueue = nextRun;
  return nextRun;
}

async function runNotificationSync(
  settings: ReminderSettings
): Promise<NotificationSyncResult> {
  const [permissionStatus, exactAlarmsGranted] = await Promise.all([
    getNotificationPermissionStatus(),
    getExactAlarmsGranted(),
  ]);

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
      exactAlarmsGranted: true,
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
      exactAlarmsGranted,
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
      exactAlarmsGranted,
    };
  }

  const soundValue: boolean | string = settings.soundEnabled ? 'default' : false;
  // On Android, alarmClock uses AlarmManager.setAlarmClock(), which is exempt
  // from Pixel Doze mode & Adaptive Battery deferral so reminders fire on time.
  const delivery = Platform.OS === 'android' ? ('alarmClock' as const) : undefined;
  let scheduledCount = 0;

  if (settings.snoozedUntilIso) {
    const snoozeDate = new Date(settings.snoozedUntilIso);
    if (
      !Number.isNaN(snoozeDate.getTime()) &&
      snoozeDate.getTime() > now.getTime() + 5000
    ) {
      const prompt = getStretchPromptByIndex(0);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Snoozed Stretch Reminder',
          body: prompt.notificationBody,
          sound: soundValue,
          priority: Notifications.AndroidNotificationPriority.MAX,
          categoryIdentifier: STRETCH_CATEGORY_ID,
          data: { type: 'snooze', stretchTitle: prompt.title },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: snoozeDate,
          channelId: STRETCH_CHANNEL_ID,
          ...(delivery ? { delivery } : {}),
        },
      });
      scheduledCount += 1;
    }
  }

  const maxRegularSlots = MAX_IOS_SAFE_NOTIFICATIONS - scheduledCount;

  // Strategy 1: All 7 days active & not paused -> repeating DAILY exact triggers
  if (!paused && settings.activeDays.length === 7 && slots.length <= maxRegularSlots) {
    for (let i = 0; i < slots.length; i++) {
      const slot = slots[i];
      const prompt = getStretchPromptByIndex(i);
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `Time to Stretch • ${prompt.title}`,
          body: prompt.notificationBody,
          sound: soundValue,
          priority: Notifications.AndroidNotificationPriority.MAX,
          categoryIdentifier: STRETCH_CATEGORY_ID,
          data: { type: 'scheduled', stretchTitle: prompt.title },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: slot.hour,
          minute: slot.minute,
          channelId: STRETCH_CHANNEL_ID,
          ...(delivery ? { delivery } : {}),
        },
      });
      scheduledCount += 1;
    }

    const osScheduled = await Notifications.getAllScheduledNotificationsAsync();
    return {
      scheduledCount: osScheduled.length || scheduledCount,
      strategy: 'daily',
      permissionStatus,
      exactAlarmsGranted,
    };
  }

  // Strategy 2: Specific weekdays & fits under iOS 64-limit -> WEEKLY exact triggers
  if (!paused && slots.length * settings.activeDays.length <= maxRegularSlots) {
    let promptCursor = 0;
    for (const day of settings.activeDays) {
      const expoWeekday = day + 1;
      for (const slot of slots) {
        const prompt = getStretchPromptByIndex(promptCursor++);
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `Time to Stretch • ${prompt.title}`,
            body: prompt.notificationBody,
            sound: soundValue,
            priority: Notifications.AndroidNotificationPriority.MAX,
            categoryIdentifier: STRETCH_CATEGORY_ID,
            data: { type: 'scheduled', stretchTitle: prompt.title },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: expoWeekday,
            hour: slot.hour,
            minute: slot.minute,
            channelId: STRETCH_CHANNEL_ID,
            ...(delivery ? { delivery } : {}),
          },
        });
        scheduledCount += 1;
      }
    }

    const osScheduled = await Notifications.getAllScheduledNotificationsAsync();
    return {
      scheduledCount: osScheduled.length || scheduledCount,
      strategy: 'weekly',
      permissionStatus,
      exactAlarmsGranted,
    };
  }

  // Strategy 3: Paused for rest of today or dense weekday schedule -> rolling DATE queue
  const upcomingDates = getUpcomingOccurrences(settings, now, maxRegularSlots);
  for (let i = 0; i < upcomingDates.length; i++) {
    const prompt = getStretchPromptByIndex(i);
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Time to Stretch • ${prompt.title}`,
        body: prompt.notificationBody,
        sound: soundValue,
        priority: Notifications.AndroidNotificationPriority.MAX,
        categoryIdentifier: STRETCH_CATEGORY_ID,
        data: { type: 'scheduled', stretchTitle: prompt.title },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: upcomingDates[i],
        channelId: STRETCH_CHANNEL_ID,
        ...(delivery ? { delivery } : {}),
      },
    });
    scheduledCount += 1;
  }

  const osScheduled = await Notifications.getAllScheduledNotificationsAsync();
  return {
    scheduledCount: osScheduled.length || scheduledCount,
    strategy: 'date-queue',
    permissionStatus,
    exactAlarmsGranted,
  };
}

export async function scheduleSnoozeNotification(
  minutes: number,
  soundEnabled: boolean
): Promise<Date> {
  const target = new Date(Date.now() + minutes * 60 * 1000);
  const prompt = getStretchPromptByIndex(Math.floor(Math.random() * 6));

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
  const delivery = Platform.OS === 'android' ? ('alarmClock' as const) : undefined;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `Snoozed Stretch • ${prompt.title}`,
      body: prompt.notificationBody,
      sound: soundEnabled ? 'default' : false,
      priority: Notifications.AndroidNotificationPriority.MAX,
      categoryIdentifier: STRETCH_CATEGORY_ID,
      data: { type: 'snooze', stretchTitle: prompt.title },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: target,
      channelId: STRETCH_CHANNEL_ID,
      ...(delivery ? { delivery } : {}),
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

  const target = new Date(Date.now() + 3000);
  const delivery = Platform.OS === 'android' ? ('alarmClock' as const) : undefined;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: `Time to Stretch • ${prompt.title}`,
      body: prompt.notificationBody,
      sound: soundEnabled ? 'default' : false,
      priority: Notifications.AndroidNotificationPriority.MAX,
      categoryIdentifier: STRETCH_CATEGORY_ID,
      data: { type: 'test', stretchTitle: prompt.title },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: target,
      channelId: STRETCH_CHANNEL_ID,
      ...(delivery ? { delivery } : {}),
    },
  });

  return true;
}
