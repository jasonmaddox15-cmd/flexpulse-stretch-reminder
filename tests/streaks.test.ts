import { describe, expect, it } from 'vitest';
import { StretchLogEntry } from '../src/types';
import {
  calculateStreakSummary,
  getLastNDaysStats,
} from '../src/utils/streaks';

function makeLog(dateKey: string, index: number): StretchLogEntry {
  return {
    id: `${dateKey}-${index}`,
    dateKey,
    timestampIso: `${dateKey}T12:00:00.000Z`,
    stretchTitle: 'Neck & Shoulder Release',
    source: 'app',
  };
}

describe('streak and progress utilities', () => {
  const today = new Date(2026, 11, 28, 10, 0, 0); // 2026-12-28

  it('computes current streak including today and tracks goal completion', () => {
    const logs: StretchLogEntry[] = [
      makeLog('2026-12-26', 1),
      makeLog('2026-12-27', 1),
      makeLog('2026-12-27', 2),
      makeLog('2026-12-28', 1),
      makeLog('2026-12-28', 2),
    ];

    const summary = calculateStreakSummary(logs, 2, today);
    expect(summary.currentStreak).toBe(3);
    expect(summary.goalStreak).toBe(2);
    expect(summary.longestStreak).toBe(3);
    expect(summary.todayCount).toBe(2);
    expect(summary.todayGoalMet).toBe(true);
    expect(summary.totalStretches).toBe(5);
  });

  it('keeps current streak alive from yesterday before today has any logs', () => {
    const logs: StretchLogEntry[] = [
      makeLog('2026-12-25', 1),
      makeLog('2026-12-26', 1),
      makeLog('2026-12-27', 1),
    ];

    const summary = calculateStreakSummary(logs, 8, today);
    expect(summary.todayCount).toBe(0);
    expect(summary.currentStreak).toBe(3);
    expect(summary.longestStreak).toBe(3);
  });

  it('resets current streak to 0 when both today and yesterday were missed, preserving longestStreak', () => {
    const logs: StretchLogEntry[] = [
      makeLog('2026-12-20', 1),
      makeLog('2026-12-21', 1),
      makeLog('2026-12-22', 1),
      makeLog('2026-12-23', 1),
    ];

    const summary = calculateStreakSummary(logs, 8, today);
    expect(summary.currentStreak).toBe(0);
    expect(summary.longestStreak).toBe(4);
  });

  it('returns exact 7-day and 28-day stats windows ending today', () => {
    const logs: StretchLogEntry[] = [makeLog('2026-12-28', 1)];
    const last7 = getLastNDaysStats(logs, 4, 7, today);
    expect(last7).toHaveLength(7);
    expect(last7[0].dateKey).toBe('2026-12-22');
    expect(last7[6].dateKey).toBe('2026-12-28');
    expect(last7[6].count).toBe(1);
    expect(last7[6].progress).toBe(0.25);

    const last28 = getLastNDaysStats(logs, 4, 28, today);
    expect(last28).toHaveLength(28);
    expect(last28[27].dateKey).toBe('2026-12-28');
  });
});
