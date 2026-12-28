import { DayStats, StreakSummary, StretchLogEntry } from '../types';
import { toDateKey } from './schedule';

/**
 * Parses YYYY-MM-DD into a local noon Date so DST transitions never shift the calendar day.
 */
export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const base = parseDateKey(dateKey);
  base.setDate(base.getDate() + deltaDays);
  return toDateKey(base);
}

export function getLogsForDate(
  logs: StretchLogEntry[],
  dateKey: string
): StretchLogEntry[] {
  return logs
    .filter((entry) => entry.dateKey === dateKey)
    .sort(
      (a, b) =>
        new Date(b.timestampIso).getTime() - new Date(a.timestampIso).getTime()
    );
}

export function buildCountsByDate(logs: StretchLogEntry[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const entry of logs) {
    counts.set(entry.dateKey, (counts.get(entry.dateKey) ?? 0) + 1);
  }
  return counts;
}

export function getDayStats(
  countsByDate: Map<string, number>,
  dateKey: string,
  dailyGoal: number
): DayStats {
  const safeGoal = Math.max(1, dailyGoal);
  const count = countsByDate.get(dateKey) ?? 0;
  return {
    dateKey,
    date: parseDateKey(dateKey),
    count,
    dailyGoal: safeGoal,
    goalMet: count >= safeGoal,
    progress: Math.min(1, count / safeGoal),
  };
}

export function getLastNDaysStats(
  logs: StretchLogEntry[],
  dailyGoal: number,
  days: number,
  now: Date = new Date()
): DayStats[] {
  const counts = buildCountsByDate(logs);
  const todayKey = toDateKey(now);
  const result: DayStats[] = [];

  for (let offset = days - 1; offset >= 0; offset--) {
    const key = addDaysToDateKey(todayKey, -offset);
    result.push(getDayStats(counts, key, dailyGoal));
  }
  return result;
}

function countConsecutiveDaysEndingAt(
  counts: Map<string, number>,
  startDateKey: string,
  minCount: number
): number {
  let streak = 0;
  let cursor = startDateKey;
  while ((counts.get(cursor) ?? 0) >= minCount) {
    streak += 1;
    cursor = addDaysToDateKey(cursor, -1);
  }
  return streak;
}

export function calculateStreakSummary(
  logs: StretchLogEntry[],
  dailyGoal: number,
  now: Date = new Date()
): StreakSummary {
  const safeGoal = Math.max(1, dailyGoal);
  const counts = buildCountsByDate(logs);
  const todayKey = toDateKey(now);
  const yesterdayKey = addDaysToDateKey(todayKey, -1);

  const todayCount = counts.get(todayKey) ?? 0;
  const todayGoalMet = todayCount >= safeGoal;

  // Keep streak alive if user stretched yesterday and hasn't done today's first stretch yet
  const activeStartKey = todayCount >= 1 ? todayKey : yesterdayKey;
  const currentStreak =
    (counts.get(activeStartKey) ?? 0) >= 1
      ? countConsecutiveDaysEndingAt(counts, activeStartKey, 1)
      : 0;

  const goalStartKey = todayCount >= safeGoal ? todayKey : yesterdayKey;
  const goalStreak =
    (counts.get(goalStartKey) ?? 0) >= safeGoal
      ? countConsecutiveDaysEndingAt(counts, goalStartKey, safeGoal)
      : 0;

  // Compute longest active streak across all recorded dates
  const activeDates = Array.from(counts.entries())
    .filter(([, count]) => count >= 1)
    .map(([dateKey]) => dateKey)
    .sort();

  let longestStreak = 0;
  let running = 0;
  let prevDateKey: string | null = null;

  for (const dateKey of activeDates) {
    if (prevDateKey && addDaysToDateKey(prevDateKey, 1) === dateKey) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > longestStreak) {
      longestStreak = running;
    }
    prevDateKey = dateKey;
  }

  const last7 = getLastNDaysStats(logs, safeGoal, 7, now);
  const activeDaysLast7 = last7.filter((d) => d.count >= 1).length;
  const avgProgress =
    last7.reduce((sum, d) => sum + d.progress, 0) / Math.max(1, last7.length);

  return {
    currentStreak,
    goalStreak,
    longestStreak,
    todayCount,
    dailyGoal: safeGoal,
    todayGoalMet,
    totalStretches: logs.length,
    activeDaysLast7,
    weeklyCompletionRate: Math.round(avgProgress * 100),
  };
}
