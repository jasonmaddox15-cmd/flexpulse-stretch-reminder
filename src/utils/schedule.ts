import { ReminderSettings, TimeSlot, Weekday } from '../types';

export const DEFAULT_SETTINGS: ReminderSettings = {
  enabled: true,
  startMinutes: 7 * 60, // 7:00 AM
  endMinutes: 21 * 60, // 9:00 PM
  intervalMinutes: 45,
  activeDays: [0, 1, 2, 3, 4, 5, 6],
  dailyGoal: 8,
  pausedUntilIso: null,
  snoozedUntilIso: null,
  soundEnabled: true,
};

export const WEEKDAY_LABELS: { day: Weekday; short: string; single: string }[] = [
  { day: 0, short: 'Sun', single: 'S' },
  { day: 1, short: 'Mon', single: 'M' },
  { day: 2, short: 'Tue', single: 'T' },
  { day: 3, short: 'Wed', single: 'W' },
  { day: 4, short: 'Thu', single: 'T' },
  { day: 5, short: 'Fri', single: 'F' },
  { day: 6, short: 'Sat', single: 'S' },
];

export const MAX_IOS_SAFE_NOTIFICATIONS = 60;

export function clampMinutesOfDay(minutes: number): number {
  return Math.max(0, Math.min(23 * 60 + 45, Math.round(minutes)));
}

/**
 * Generates all reminder time slots within [startMinutes, endMinutes]
 * spaced every intervalMinutes.
 */
export function generateDailySlots(
  startMinutes: number,
  endMinutes: number,
  intervalMinutes: number
): TimeSlot[] {
  const safeInterval = Math.max(15, Math.min(240, Math.round(intervalMinutes)));
  const safeStart = Math.max(0, Math.min(23 * 60 + 59, Math.round(startMinutes)));
  const safeEnd = Math.max(safeStart, Math.min(23 * 60 + 59, Math.round(endMinutes)));

  const slots: TimeSlot[] = [];
  for (let current = safeStart; current <= safeEnd; current += safeInterval) {
    slots.push({
      hour: Math.floor(current / 60),
      minute: current % 60,
      totalMinutes: current,
    });
    if (slots.length >= 96) {
      break;
    }
  }
  return slots;
}

/**
 * Formats a Date into a local YYYY-MM-DD key (avoids UTC timezone shifting).
 */
export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isPausedAt(settings: ReminderSettings, now: Date = new Date()): boolean {
  if (!settings.pausedUntilIso) return false;
  const pausedUntil = new Date(settings.pausedUntilIso);
  return !Number.isNaN(pausedUntil.getTime()) && pausedUntil.getTime() > now.getTime();
}

export function getEndOfTodayIso(now: Date = new Date()): string {
  const end = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );
  return end.toISOString();
}

/**
 * Computes concrete future Date occurrences matching the user's daytime window,
 * interval, active weekdays, and any active pause boundary.
 */
export function getUpcomingOccurrences(
  settings: ReminderSettings,
  now: Date = new Date(),
  maxCount: number = MAX_IOS_SAFE_NOTIFICATIONS
): Date[] {
  if (!settings.enabled || settings.activeDays.length === 0 || maxCount <= 0) {
    return [];
  }

  const slots = generateDailySlots(
    settings.startMinutes,
    settings.endMinutes,
    settings.intervalMinutes
  );
  if (slots.length === 0) return [];

  const activeSet = new Set<number>(settings.activeDays);
  const pauseFloorMs = isPausedAt(settings, now)
    ? new Date(settings.pausedUntilIso!).getTime()
    : now.getTime();

  const occurrences: Date[] = [];

  for (let dayOffset = 0; dayOffset < 21 && occurrences.length < maxCount; dayOffset++) {
    const candidateDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + dayOffset,
      0,
      0,
      0,
      0
    );

    if (!activeSet.has(candidateDay.getDay())) {
      continue;
    }

    for (const slot of slots) {
      const triggerDate = new Date(
        candidateDay.getFullYear(),
        candidateDay.getMonth(),
        candidateDay.getDate(),
        slot.hour,
        slot.minute,
        0,
        0
      );

      if (triggerDate.getTime() > pauseFloorMs) {
        occurrences.push(triggerDate);
        if (occurrences.length >= maxCount) {
          break;
        }
      }
    }
  }

  return occurrences;
}

/**
 * Returns the very next reminder Date, considering both regular daytime slots
 * and an active one-off snooze reminder.
 */
export function getNextReminderDate(
  settings: ReminderSettings,
  now: Date = new Date()
): Date | null {
  if (!settings.enabled) return null;

  const upcomingRegular = getUpcomingOccurrences(settings, now, 1)[0] ?? null;

  let snoozeDate: Date | null = null;
  if (settings.snoozedUntilIso) {
    const parsed = new Date(settings.snoozedUntilIso);
    if (!Number.isNaN(parsed.getTime()) && parsed.getTime() > now.getTime()) {
      snoozeDate = parsed;
    }
  }

  if (snoozeDate && upcomingRegular) {
    return snoozeDate.getTime() < upcomingRegular.getTime()
      ? snoozeDate
      : upcomingRegular;
  }

  return snoozeDate ?? upcomingRegular;
}

export function formatTime(hour: number, minute: number): string {
  const normalizedHour = ((hour % 24) + 24) % 24;
  const period = normalizedHour >= 12 ? 'PM' : 'AM';
  const displayHour = normalizedHour % 12 === 0 ? 12 : normalizedHour % 12;
  const displayMinute = String(minute).padStart(2, '0');
  return `${displayHour}:${displayMinute} ${period}`;
}

export function formatMinutesOfDay(totalMinutes: number): string {
  const clamped = Math.max(0, Math.min(23 * 60 + 59, Math.round(totalMinutes)));
  return formatTime(Math.floor(clamped / 60), clamped % 60);
}

export function formatCountdown(target: Date, now: Date = new Date()): string {
  const diffMs = target.getTime() - now.getTime();
  if (diffMs <= 0) return 'now';

  const totalSeconds = Math.ceil(diffMs / 1000);
  if (totalSeconds < 60) {
    return `${totalSeconds}s`;
  }

  const totalMinutes = Math.ceil(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}m`;
  }
  if (minutes === 0) {
    return `${hours}h`;
  }
  return `${hours}h ${minutes}m`;
}

export function formatClockDate(date: Date, now: Date = new Date()): string {
  const timeText = formatTime(date.getHours(), date.getMinutes());
  const todayKey = toDateKey(now);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const targetKey = toDateKey(date);

  if (targetKey === todayKey) {
    return `Today at ${timeText}`;
  }
  if (targetKey === toDateKey(tomorrow)) {
    return `Tomorrow at ${timeText}`;
  }
  const weekday = WEEKDAY_LABELS[date.getDay()]?.short ?? '';
  return `${weekday} at ${timeText}`;
}
