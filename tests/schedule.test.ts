import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  formatCountdown,
  formatMinutesOfDay,
  formatTime,
  generateDailySlots,
  getEndOfTodayIso,
  getNextReminderDate,
  getUpcomingOccurrences,
  toDateKey,
} from '../src/utils/schedule';

describe('schedule utilities', () => {
  it('generates 19 daytime slots every 45 minutes from 7:00 AM to 9:00 PM', () => {
    const slots = generateDailySlots(7 * 60, 21 * 60, 45);
    expect(slots).toHaveLength(19);
    expect(slots[0]).toEqual({ hour: 7, minute: 0, totalMinutes: 420 });
    expect(slots[1]).toEqual({ hour: 7, minute: 45, totalMinutes: 465 });
    expect(slots[slots.length - 1]).toEqual({
      hour: 20,
      minute: 30,
      totalMinutes: 1230,
    });
  });

  it('finds the next upcoming reminder within the daytime window', () => {
    const now = new Date(2026, 11, 28, 8, 10, 0); // Dec 28, 2026 at 8:10 AM
    const next = getNextReminderDate(DEFAULT_SETTINGS, now);
    expect(next).not.toBeNull();
    expect(next!.getHours()).toBe(8);
    expect(next!.getMinutes()).toBe(30);
    expect(toDateKey(next!)).toBe('2026-12-28');
  });

  it('rolls over to 7:00 AM the next day after the 8:30 PM final slot', () => {
    const now = new Date(2026, 11, 28, 20, 45, 0); // 8:45 PM
    const next = getNextReminderDate(DEFAULT_SETTINGS, now);
    expect(next).not.toBeNull();
    expect(toDateKey(next!)).toBe('2026-12-29');
    expect(next!.getHours()).toBe(7);
    expect(next!.getMinutes()).toBe(0);
  });

  it('respects pause for rest of today and resumes tomorrow at start time', () => {
    const now = new Date(2026, 11, 28, 10, 0, 0);
    const pausedSettings = {
      ...DEFAULT_SETTINGS,
      pausedUntilIso: getEndOfTodayIso(now),
    };
    const next = getNextReminderDate(pausedSettings, now);
    expect(next).not.toBeNull();
    expect(toDateKey(next!)).toBe('2026-12-29');
    expect(next!.getHours()).toBe(7);
    expect(next!.getMinutes()).toBe(0);
  });

  it('prefers an active snooze when it fires sooner than the next regular slot', () => {
    const now = new Date(2026, 11, 28, 8, 0, 0);
    const snoozeTarget = new Date(2026, 11, 28, 8, 10, 0);
    const snoozedSettings = {
      ...DEFAULT_SETTINGS,
      snoozedUntilIso: snoozeTarget.toISOString(),
    };
    const next = getNextReminderDate(snoozedSettings, now);
    expect(next).not.toBeNull();
    expect(next!.getHours()).toBe(8);
    expect(next!.getMinutes()).toBe(10);
  });

  it('skips inactive weekdays when generating upcoming occurrences', () => {
    // Dec 26, 2026 is a Saturday (day 6); weekdays-only should jump to Monday Dec 28
    const saturdayMorning = new Date(2026, 11, 26, 9, 0, 0);
    const weekdayOnly = {
      ...DEFAULT_SETTINGS,
      activeDays: [1, 2, 3, 4, 5] as (0 | 1 | 2 | 3 | 4 | 5 | 6)[],
    };
    const upcoming = getUpcomingOccurrences(weekdayOnly, saturdayMorning, 3);
    expect(upcoming).toHaveLength(3);
    expect(toDateKey(upcoming[0])).toBe('2026-12-28');
    expect(upcoming[0].getHours()).toBe(7);
    expect(upcoming[0].getMinutes()).toBe(0);
  });

  it('returns null when reminders are disabled', () => {
    const now = new Date(2026, 11, 28, 10, 0, 0);
    const next = getNextReminderDate({ ...DEFAULT_SETTINGS, enabled: false }, now);
    expect(next).toBeNull();
  });

  it('formats times and countdowns cleanly', () => {
    expect(formatTime(7, 0)).toBe('7:00 AM');
    expect(formatTime(12, 15)).toBe('12:15 PM');
    expect(formatMinutesOfDay(21 * 60)).toBe('9:00 PM');
    const now = new Date(2026, 11, 28, 8, 0, 0);
    expect(formatCountdown(new Date(2026, 11, 28, 8, 25, 0), now)).toBe('25m');
    expect(formatCountdown(new Date(2026, 11, 28, 10, 15, 0), now)).toBe('2h 15m');
  });
});
