import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import { buildSlotKey, getStretchPromptByIndex } from '../constants/stretches';
import {
  ACTION_MARK_DONE,
  ACTION_SNOOZE_10,
  configureNotifications,
  getNotificationPermissionStatus,
  requestExactAlarmPermissions,
  requestNotificationPermissions,
  scheduleSnoozeNotification,
  sendTestNotification,
  syncScheduledNotifications,
} from '../services/notifications';
import {
  loadSettings,
  loadStretchLogs,
  saveSettings,
  saveStretchLogs,
} from '../services/storage';
import {
  NotificationSyncResult,
  PermissionState,
  ReminderSettings,
  StretchLogEntry,
} from '../types';
import {
  DEFAULT_SETTINGS,
  generateDailySlots,
  getEndOfTodayIso,
  getNextReminderDate,
  isPausedAt,
  toDateKey,
} from '../utils/schedule';
import { calculateStreakSummary, getLogsForDate } from '../utils/streaks';

configureNotifications();

function triggerHaptic(type: 'light' | 'success'): void {
  if (Platform.OS === 'web') return;
  if (type === 'success') {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  } else {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }
}

export function useStretchApp() {
  const [settings, setSettings] = useState<ReminderSettings>(DEFAULT_SETTINGS);
  const [logs, setLogs] = useState<StretchLogEntry[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [permissionStatus, setPermissionStatus] =
    useState<PermissionState>('undetermined');
  const [syncResult, setSyncResult] = useState<NotificationSyncResult>({
    scheduledCount: 0,
    strategy: 'none',
    permissionStatus: 'undetermined',
    exactAlarmsGranted: true,
  });
  const [now, setNow] = useState<Date>(() => new Date());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settingsRef = useRef<ReminderSettings>(settings);
  settingsRef.current = settings;

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  const persistAndSync = useCallback(async (nextSettings: ReminderSettings) => {
    setSettings(nextSettings);
    settingsRef.current = nextSettings;
    await saveSettings(nextSettings);
    const result = await syncScheduledNotifications(nextSettings);
    setPermissionStatus(result.permissionStatus);
    setSyncResult(result);
    return result;
  }, []);

  const logStretch = useCallback(
    async (
      stretchTitle?: string,
      source: 'app' | 'notification' = 'app',
      slotKey?: string
    ) => {
      const currentTime = new Date();
      const todayKeyLocal = toDateKey(currentTime);
      const fallbackPrompt = getStretchPromptByIndex(0);
      const entry: StretchLogEntry = {
        id: `${currentTime.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
        dateKey: todayKeyLocal,
        slotKey,
        timestampIso: currentTime.toISOString(),
        stretchTitle: stretchTitle || fallbackPrompt.title,
        source,
      };

      setLogs((prev) => {
        if (slotKey && prev.some((item) => item.slotKey === slotKey)) {
          return prev;
        }
        const next = [entry, ...prev];
        saveStretchLogs(next);
        return next;
      });
      setNow(currentTime);
      triggerHaptic('success');
      showToast(`Done: ${entry.stretchTitle}`);
    },
    [showToast]
  );

  const toggleSlotDone = useCallback(
    async (slotKey: string, routineTitle: string) => {
      const currentTime = new Date();
      let wasCompleted = false;

      setLogs((prev) => {
        const existing = prev.find((item) => item.slotKey === slotKey);
        if (existing) {
          wasCompleted = true;
          const next = prev.filter((item) => item.slotKey !== slotKey);
          saveStretchLogs(next);
          return next;
        }
        const entry: StretchLogEntry = {
          id: `${currentTime.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
          dateKey: toDateKey(currentTime),
          slotKey,
          timestampIso: currentTime.toISOString(),
          stretchTitle: routineTitle,
          source: 'app',
        };
        const next = [entry, ...prev];
        saveStretchLogs(next);
        return next;
      });

      setNow(currentTime);
      if (wasCompleted) {
        triggerHaptic('light');
        showToast('Marked as not done');
      } else {
        triggerHaptic('success');
        showToast(`Done: ${routineTitle}`);
      }
    },
    [showToast]
  );

  const snoozeReminder = useCallback(
    async (minutes: number = 10) => {
      const current = settingsRef.current;
      const perm =
        permissionStatus === 'granted'
          ? 'granted'
          : await requestNotificationPermissions();
      setPermissionStatus(perm);

      const targetDate = await scheduleSnoozeNotification(
        minutes,
        current.soundEnabled
      );
      const updated: ReminderSettings = {
        ...current,
        snoozedUntilIso: targetDate.toISOString(),
      };
      setSettings(updated);
      settingsRef.current = updated;
      await saveSettings(updated);
      setNow(new Date());
      triggerHaptic('light');
      showToast(`Snoozed reminder for ${minutes} minutes`);
    },
    [permissionStatus, showToast]
  );

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const [loadedSettings, loadedLogs, currentPerm] = await Promise.all([
        loadSettings(),
        loadStretchLogs(),
        getNotificationPermissionStatus(),
      ]);

      if (!active) return;

      const bootNow = new Date();
      const cleanedSettings: ReminderSettings = {
        ...loadedSettings,
        pausedUntilIso:
          loadedSettings.pausedUntilIso &&
          new Date(loadedSettings.pausedUntilIso).getTime() > bootNow.getTime()
            ? loadedSettings.pausedUntilIso
            : null,
        snoozedUntilIso:
          loadedSettings.snoozedUntilIso &&
          new Date(loadedSettings.snoozedUntilIso).getTime() > bootNow.getTime()
            ? loadedSettings.snoozedUntilIso
            : null,
      };

      setSettings(cleanedSettings);
      settingsRef.current = cleanedSettings;
      setLogs(loadedLogs);
      setPermissionStatus(currentPerm);
      setIsLoaded(true);

      let finalPerm = currentPerm;
      if (
        cleanedSettings.enabled &&
        currentPerm === 'undetermined' &&
        Platform.OS !== 'web'
      ) {
        finalPerm = await requestNotificationPermissions();
        if (!active) return;
        setPermissionStatus(finalPerm);
      }

      const result = await syncScheduledNotifications(cleanedSettings);
      if (!active) return;
      setSyncResult(result);
    }

    bootstrap();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleAppState = async (nextState: AppStateStatus) => {
      if (nextState !== 'active' || !isLoaded) return;
      const currentNow = new Date();
      setNow(currentNow);
      const current = settingsRef.current;

      const needsPauseClear =
        current.pausedUntilIso !== null &&
        new Date(current.pausedUntilIso).getTime() <= currentNow.getTime();
      const needsSnoozeClear =
        current.snoozedUntilIso !== null &&
        new Date(current.snoozedUntilIso).getTime() <= currentNow.getTime();

      const refreshed: ReminderSettings =
        needsPauseClear || needsSnoozeClear
          ? {
              ...current,
              pausedUntilIso: needsPauseClear ? null : current.pausedUntilIso,
              snoozedUntilIso: needsSnoozeClear ? null : current.snoozedUntilIso,
            }
          : current;

      if (needsPauseClear || needsSnoozeClear) {
        await saveSettings(refreshed);
        setSettings(refreshed);
        settingsRef.current = refreshed;
      }

      const result = await syncScheduledNotifications(refreshed);
      setPermissionStatus(result.permissionStatus);
      setSyncResult(result);
    };

    const subscription = AppState.addEventListener('change', handleAppState);
    return () => subscription.remove();
  }, [isLoaded]);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const actionId = response.actionIdentifier;
        const data = response.notification.request.content.data as
          | { stretchTitle?: string }
          | undefined;

        if (actionId === ACTION_MARK_DONE) {
          const currentNow = new Date();
          const slots = generateDailySlots(
            settingsRef.current.startMinutes,
            settingsRef.current.endMinutes,
            settingsRef.current.intervalMinutes
          );
          const nowMins = currentNow.getHours() * 60 + currentNow.getMinutes();
          const matchingSlot =
            [...slots].reverse().find((s) => s.totalMinutes <= nowMins + 15) ??
            slots[0];
          const slotKey = matchingSlot
            ? buildSlotKey(
                toDateKey(currentNow),
                matchingSlot.hour,
                matchingSlot.minute
              )
            : undefined;
          logStretch(data?.stretchTitle, 'notification', slotKey);
        } else if (actionId === ACTION_SNOOZE_10) {
          snoozeReminder(10);
        }
      }
    );

    return () => subscription.remove();
  }, [logStretch, snoozeReminder]);

  const updateSettings = useCallback(
    async (partial: Partial<ReminderSettings>) => {
      const next: ReminderSettings = {
        ...settingsRef.current,
        ...partial,
      };
      if (next.endMinutes < next.startMinutes) {
        next.endMinutes = Math.min(23 * 60 + 45, next.startMinutes + 60);
      }
      await persistAndSync(next);
    },
    [persistAndSync]
  );

  const enablePermissions = useCallback(async () => {
    const status = await requestNotificationPermissions();
    setPermissionStatus(status);
    if (status === 'granted') {
      const result = await syncScheduledNotifications(settingsRef.current);
      setSyncResult(result);
      showToast('Notifications enabled & schedule synced');
    } else {
      showToast('Enable notifications in device Settings to receive alerts');
    }
    return status;
  }, [showToast]);

  const enableExactAlarms = useCallback(async () => {
    const granted = await requestExactAlarmPermissions();
    const result = await syncScheduledNotifications(settingsRef.current);
    setPermissionStatus(result.permissionStatus);
    setSyncResult(result);
    showToast(
      granted
        ? 'Exact alarms enabled — reminders will fire on time'
        : 'Allow Alarms & reminders in Settings for exact timing'
    );
    return granted;
  }, [showToast]);

  const toggleEnabled = useCallback(async () => {
    const nextEnabled = !settingsRef.current.enabled;
    if (nextEnabled && permissionStatus !== 'granted') {
      await requestNotificationPermissions();
    }
    await persistAndSync({
      ...settingsRef.current,
      enabled: nextEnabled,
      pausedUntilIso: nextEnabled ? null : settingsRef.current.pausedUntilIso,
    });
    triggerHaptic('light');
    showToast(nextEnabled ? 'Reminders turned on' : 'Reminders turned off');
  }, [permissionStatus, persistAndSync, showToast]);

  const togglePauseToday = useCallback(async () => {
    const currentNow = new Date();
    const currentlyPaused = isPausedAt(settingsRef.current, currentNow);
    const nextPausedUntil = currentlyPaused ? null : getEndOfTodayIso(currentNow);
    await persistAndSync({
      ...settingsRef.current,
      pausedUntilIso: nextPausedUntil,
    });
    triggerHaptic('light');
    showToast(
      currentlyPaused
        ? 'Reminders resumed for today'
        : 'Paused for the rest of today'
    );
  }, [persistAndSync, showToast]);

  const triggerTestNotification = useCallback(async () => {
    const sent = await sendTestNotification(settingsRef.current.soundEnabled);
    triggerHaptic('light');
    if (sent) {
      showToast('Test notification arriving in 3 seconds...');
    } else {
      showToast('Please allow notifications to test alerts');
    }
  }, [showToast]);

  const dailySlots = useMemo(
    () =>
      generateDailySlots(
        settings.startMinutes,
        settings.endMinutes,
        settings.intervalMinutes
      ),
    [settings.startMinutes, settings.endMinutes, settings.intervalMinutes]
  );

  const isPausedToday = useMemo(() => isPausedAt(settings, now), [settings, now]);

  const nextReminderDate = useMemo(
    () => getNextReminderDate(settings, now),
    [settings, now]
  );

  const todayKey = useMemo(() => toDateKey(now), [now]);

  const todayLogs = useMemo(
    () => getLogsForDate(logs, todayKey),
    [logs, todayKey]
  );

  const completedSlotKeys = useMemo(() => {
    const set = new Set<string>();
    for (const entry of todayLogs) {
      if (entry.slotKey) {
        set.add(entry.slotKey);
      }
    }
    return set;
  }, [todayLogs]);

  const streakSummary = useMemo(
    () => calculateStreakSummary(logs, settings.dailyGoal, now),
    [logs, settings.dailyGoal, now]
  );

  return {
    isLoaded,
    settings,
    logs,
    todayLogs,
    todayKey,
    dailySlots,
    completedSlotKeys,
    isPausedToday,
    nextReminderDate,
    now,
    streakSummary,
    permissionStatus,
    syncResult,
    toastMessage,
    updateSettings,
    toggleEnabled,
    togglePauseToday,
    snoozeReminder,
    triggerTestNotification,
    enablePermissions,
    enableExactAlarms,
    toggleSlotDone,
  };
}
