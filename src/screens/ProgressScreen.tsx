import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII, SPACING } from '../constants/theme';
import { StreakSummary, StretchLogEntry } from '../types';
import { formatTime, toDateKey, WEEKDAY_LABELS } from '../utils/schedule';
import { getLastNDaysStats, parseDateKey } from '../utils/streaks';

interface ProgressScreenProps {
  logs: StretchLogEntry[];
  streakSummary: StreakSummary;
  now: Date;
}

export function ProgressScreen({
  logs,
  streakSummary,
  now,
}: ProgressScreenProps) {
  const last7Days = useMemo(
    () => getLastNDaysStats(logs, streakSummary.dailyGoal, 7, now),
    [logs, streakSummary.dailyGoal, now]
  );

  const last28Days = useMemo(
    () => getLastNDaysStats(logs, streakSummary.dailyGoal, 28, now),
    [logs, streakSummary.dailyGoal, now]
  );

  const maxBarValue = useMemo(() => {
    const maxLogged = Math.max(...last7Days.map((d) => d.count), 0);
    return Math.max(streakSummary.dailyGoal, maxLogged, 1);
  }, [last7Days, streakSummary.dailyGoal]);

  const groupedRecent = useMemo(() => {
    const map = new Map<string, StretchLogEntry[]>();
    for (const entry of logs.slice(0, 40)) {
      const existing = map.get(entry.dateKey) ?? [];
      existing.push(entry);
      map.set(entry.dateKey, existing);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [logs]);

  const todayKey = toDateKey(now);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.subtitle}>CONSISTENCY & STREAKS</Text>
        <Text style={styles.title}>Progress</Text>
      </View>

      {/* Streak Hero */}
      <View style={styles.streakCard}>
        <View style={styles.streakHeroTop}>
          <View style={styles.flameCircle}>
            <Ionicons name="flame" size={30} color={COLORS.accent} />
          </View>
          <View style={styles.streakHeroText}>
            <Text style={styles.streakNumber}>
              {streakSummary.currentStreak} day
              {streakSummary.currentStreak === 1 ? '' : 's'}
            </Text>
            <Text style={styles.streakSub}>
              {streakSummary.todayCount > 0
                ? 'Active streak — today is locked in!'
                : streakSummary.currentStreak > 0
                ? 'Log 1 stretch today to keep your streak alive'
                : 'Log your first stretch to start a streak'}
            </Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{streakSummary.longestStreak}</Text>
            <Text style={styles.statLabel}>Best Streak</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{streakSummary.totalStretches}</Text>
            <Text style={styles.statLabel}>Total Logged</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statValue}>
              {streakSummary.weeklyCompletionRate}%
            </Text>
            <Text style={styles.statLabel}>7-Day Goal</Text>
          </View>
        </View>
      </View>

      {/* 7-Day Activity Bar Chart */}
      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Last 7 Days</Text>
          <Text style={styles.sectionMeta}>
            Goal: {streakSummary.dailyGoal}/day
          </Text>
        </View>

        <View style={styles.chartWrap}>
          {last7Days.map((day) => {
            const heightPct = Math.round((day.count / maxBarValue) * 100);
            const isToday = day.dateKey === todayKey;
            const dayLabel = WEEKDAY_LABELS[day.date.getDay()]?.short ?? '';
            return (
              <View key={day.dateKey} style={styles.barColumn}>
                <Text style={styles.barCountLabel}>
                  {day.count > 0 ? day.count : ''}
                </Text>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${Math.max(heightPct, day.count > 0 ? 10 : 0)}%`,
                        backgroundColor: day.goalMet
                          ? COLORS.primary
                          : day.count > 0
                          ? COLORS.primaryMuted
                          : 'transparent',
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[styles.barDayLabel, isToday && styles.barDayToday]}
                >
                  {dayLabel}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* 28-Day Consistency Grid */}
      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>28-Day Rhythm</Text>
          <Text style={styles.sectionMeta}>
            {streakSummary.activeDaysLast7}/7 active this week
          </Text>
        </View>

        <View style={styles.heatmapGrid}>
          {last28Days.map((day) => {
            const isToday = day.dateKey === todayKey;
            let bg: string = COLORS.surfaceSubtle;
            if (day.goalMet) {
              bg = COLORS.primary;
            } else if (day.count >= Math.ceil(streakSummary.dailyGoal / 2)) {
              bg = '#67AD96';
            } else if (day.count > 0) {
              bg = '#BCE0D2';
            }

            return (
              <View
                key={day.dateKey}
                style={[
                  styles.heatmapCell,
                  { backgroundColor: bg },
                  isToday && styles.heatmapCellToday,
                ]}
              >
                <Text
                  style={[
                    styles.heatmapCellDay,
                    day.goalMet && styles.heatmapCellDayLight,
                  ]}
                >
                  {day.date.getDate()}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View
              style={[styles.legendSwatch, { backgroundColor: COLORS.surfaceSubtle }]}
            />
            <Text style={styles.legendText}>None</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendSwatch, { backgroundColor: '#BCE0D2' }]} />
            <Text style={styles.legendText}>Started</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendSwatch, { backgroundColor: COLORS.primary }]} />
            <Text style={styles.legendText}>Goal Met</Text>
          </View>
        </View>
      </View>

      {/* Recent History */}
      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <Text style={styles.sectionMeta}>
            {groupedRecent.length} day{groupedRecent.length === 1 ? '' : 's'}
          </Text>
        </View>

        {groupedRecent.length === 0 ? (
          <Text style={styles.emptyHistory}>
            Your daily stretch history will appear here as you log breaks.
          </Text>
        ) : (
          <View style={styles.historyList}>
            {groupedRecent.slice(0, 7).map(([dateKey, dayEntries]) => {
              const dt = parseDateKey(dateKey);
              const label =
                dateKey === todayKey
                  ? 'Today'
                  : dt.toLocaleDateString(undefined, {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                    });

              return (
                <View key={dateKey} style={styles.historyDayBlock}>
                  <View style={styles.historyDayHeader}>
                    <Text style={styles.historyDayLabel}>{label}</Text>
                    <View
                      style={[
                        styles.historyBadge,
                        dayEntries.length >= streakSummary.dailyGoal &&
                          styles.historyBadgeMet,
                      ]}
                    >
                      <Text
                        style={[
                          styles.historyBadgeText,
                          dayEntries.length >= streakSummary.dailyGoal &&
                            styles.historyBadgeTextMet,
                        ]}
                      >
                        {dayEntries.length} / {streakSummary.dailyGoal}
                      </Text>
                    </View>
                  </View>
                  {dayEntries.slice(0, 4).map((entry) => {
                    const entryTime = new Date(entry.timestampIso);
                    return (
                      <View key={entry.id} style={styles.historyEntryRow}>
                        <Text style={styles.historyEntryTitle}>
                          {entry.stretchTitle}
                        </Text>
                        <Text style={styles.historyEntryTime}>
                          {formatTime(entryTime.getHours(), entryTime.getMinutes())}
                        </Text>
                      </View>
                    );
                  })}
                  {dayEntries.length > 4 && (
                    <Text style={styles.moreCount}>
                      +{dayEntries.length - 4} more stretches
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl + 16,
    gap: SPACING.lg,
  },
  header: {
    marginTop: SPACING.xs,
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  streakCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.xl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.lg,
  },
  streakHeroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  flameCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakHeroText: {
    flex: 1,
    gap: 2,
  },
  streakNumber: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.6,
  },
  streakSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    borderRadius: RADII.md,
    paddingVertical: SPACING.md,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: COLORS.border,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  sectionMeta: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  chartWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 150,
    paddingTop: SPACING.sm,
    gap: 8,
  },
  barColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    height: '100%',
  },
  barCountLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    height: 14,
  },
  barTrack: {
    flex: 1,
    width: '100%',
    maxWidth: 28,
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: RADII.sm,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    borderRadius: RADII.sm,
  },
  barDayLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  barDayToday: {
    color: COLORS.primary,
    fontWeight: '800',
  },
  heatmapGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  heatmapCell: {
    width: '12.6%',
    aspectRatio: 1,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heatmapCellToday: {
    borderWidth: 2,
    borderColor: COLORS.accent,
  },
  heatmapCellDay: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  heatmapCellDayLight: {
    color: COLORS.white,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SPACING.md,
    marginTop: 2,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendSwatch: {
    width: 11,
    height: 11,
    borderRadius: 3,
  },
  legendText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  emptyHistory: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  historyList: {
    gap: SPACING.md,
  },
  historyDayBlock: {
    gap: 6,
    paddingBottom: SPACING.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.borderSubtle,
  },
  historyDayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  historyDayLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  historyBadge: {
    backgroundColor: COLORS.surfaceSubtle,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  historyBadgeMet: {
    backgroundColor: COLORS.primaryLight,
  },
  historyBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  historyBadgeTextMet: {
    color: COLORS.primaryDark,
  },
  historyEntryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyEntryTitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  historyEntryTime: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  moreCount: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
});
