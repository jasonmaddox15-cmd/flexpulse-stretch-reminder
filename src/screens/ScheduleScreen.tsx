import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { COLORS, RADII, SPACING } from '../constants/theme';
import {
  NotificationSyncResult,
  PermissionState,
  ReminderSettings,
  TimeSlot,
  Weekday,
} from '../types';
import {
  clampMinutesOfDay,
  formatMinutesOfDay,
  formatTime,
  WEEKDAY_LABELS,
} from '../utils/schedule';

interface ScheduleScreenProps {
  settings: ReminderSettings;
  dailySlots: TimeSlot[];
  isPausedToday: boolean;
  permissionStatus: PermissionState;
  syncResult: NotificationSyncResult;
  onUpdateSettings: (partial: Partial<ReminderSettings>) => void;
  onTogglePauseToday: () => void;
  onTestNotification: () => void;
  onEnablePermissions: () => void;
  onEnableExactAlarms: () => void;
}

const INTERVAL_PRESETS = [30, 45, 60, 90];

const WINDOW_PRESETS = [
  { label: '7 AM – 9 PM', start: 7 * 60, end: 21 * 60 },
  { label: '8 AM – 8 PM', start: 8 * 60, end: 20 * 60 },
  { label: '9 AM – 6 PM', start: 9 * 60, end: 18 * 60 },
];

export function ScheduleScreen({
  settings,
  dailySlots,
  isPausedToday,
  permissionStatus,
  syncResult,
  onUpdateSettings,
  onTogglePauseToday,
  onTestNotification,
  onEnablePermissions,
  onEnableExactAlarms,
}: ScheduleScreenProps) {
  const adjustStart = (delta: number) => {
    const nextStart = clampMinutesOfDay(settings.startMinutes + delta);
    const minEnd = Math.min(23 * 60 + 45, nextStart + settings.intervalMinutes);
    onUpdateSettings({
      startMinutes: nextStart,
      endMinutes: Math.max(settings.endMinutes, minEnd),
    });
  };

  const adjustEnd = (delta: number) => {
    const nextEnd = clampMinutesOfDay(settings.endMinutes + delta);
    if (nextEnd < settings.startMinutes) return;
    onUpdateSettings({ endMinutes: nextEnd });
  };

  const adjustInterval = (delta: number) => {
    const next = Math.max(15, Math.min(180, settings.intervalMinutes + delta));
    onUpdateSettings({ intervalMinutes: next });
  };

  const toggleWeekday = (day: Weekday) => {
    const exists = settings.activeDays.includes(day);
    if (exists && settings.activeDays.length === 1) {
      return; // Keep at least one day active
    }
    const nextDays = exists
      ? settings.activeDays.filter((d) => d !== day)
      : ([...settings.activeDays, day].sort((a, b) => a - b) as Weekday[]);
    onUpdateSettings({ activeDays: nextDays });
  };

  const exactWord = syncResult.exactAlarmsGranted ? 'exact ' : '';
  const strategyDescription =
    syncResult.strategy === 'daily'
      ? `${syncResult.scheduledCount} ${exactWord}daily alerts active`
      : syncResult.strategy === 'weekly'
      ? `${syncResult.scheduledCount} ${exactWord}weekly alerts active`
      : syncResult.strategy === 'date-queue'
      ? `${syncResult.scheduledCount} upcoming ${exactWord}alerts queued`
      : syncResult.strategy === 'web-fallback'
      ? `${syncResult.scheduledCount} daily slots (install APK on phone for alerts)`
      : 'No alerts currently scheduled';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={styles.subtitle}>NOTIFICATION SETTINGS</Text>
        <Text style={styles.title}>Schedule</Text>
      </View>

      {/* Master Toggle & Sound */}
      <View style={styles.card}>
        <View style={styles.switchRow}>
          <View style={styles.switchTextWrap}>
            <Text style={styles.rowTitle}>Stretch Reminders</Text>
            <Text style={styles.rowSubtitle}>{strategyDescription}</Text>
          </View>
          <Switch
            value={settings.enabled}
            onValueChange={(value) =>
              onUpdateSettings({
                enabled: value,
                pausedUntilIso: value ? null : settings.pausedUntilIso,
              })
            }
            trackColor={{ false: COLORS.border, true: COLORS.primaryMuted }}
            thumbColor={settings.enabled ? COLORS.primary : '#F4F6F5'}
          />
        </View>

        <View style={styles.divider} />

        <View style={styles.switchRow}>
          <View style={styles.switchTextWrap}>
            <Text style={styles.rowTitle}>Notification Sound</Text>
            <Text style={styles.rowSubtitle}>Play a gentle chime with alerts</Text>
          </View>
          <Switch
            value={settings.soundEnabled}
            onValueChange={(value) => onUpdateSettings({ soundEnabled: value })}
            trackColor={{ false: COLORS.border, true: COLORS.primaryMuted }}
            thumbColor={settings.soundEnabled ? COLORS.primary : '#F4F6F5'}
          />
        </View>

        {permissionStatus !== 'granted' && (
          <>
            <View style={styles.divider} />
            <Pressable
              onPress={onEnablePermissions}
              style={({ pressed }) => [
                styles.permissionRowBtn,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="notifications-outline"
                size={18}
                color={COLORS.warning}
              />
              <Text style={styles.permissionRowText}>
                Enable system notification permissions
              </Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={COLORS.warning}
              />
            </Pressable>
          </>
        )}

        {permissionStatus === 'granted' && !syncResult.exactAlarmsGranted && (
          <>
            <View style={styles.divider} />
            <Pressable
              onPress={onEnableExactAlarms}
              style={({ pressed }) => [
                styles.permissionRowBtn,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="alarm-outline"
                size={18}
                color={COLORS.warning}
              />
              <Text style={styles.permissionRowText}>
                Allow Exact Alarms so Android delivers reminders on time
              </Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={COLORS.warning}
              />
            </Pressable>
          </>
        )}
      </View>

      {/* Daytime Window Card */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Daytime Window</Text>

        <View style={styles.presetRow}>
          {WINDOW_PRESETS.map((preset) => {
            const selected =
              settings.startMinutes === preset.start &&
              settings.endMinutes === preset.end;
            return (
              <Pressable
                key={preset.label}
                onPress={() =>
                  onUpdateSettings({
                    startMinutes: preset.start,
                    endMinutes: preset.end,
                  })
                }
                style={({ pressed }) => [
                  styles.presetChip,
                  selected && styles.presetChipSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.presetChipText,
                    selected && styles.presetChipTextSelected,
                  ]}
                >
                  {preset.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.timeStepperRow}>
          <Text style={styles.stepperLabel}>Start Time</Text>
          <View style={styles.stepperControls}>
            <Pressable
              onPress={() => adjustStart(-15)}
              style={({ pressed }) => [
                styles.stepBtn,
                pressed && styles.pressed,
              ]}
              accessibilityLabel="Decrease start time by 15 minutes"
            >
              <Ionicons name="remove" size={18} color={COLORS.text} />
            </Pressable>
            <Text style={styles.timeValue}>
              {formatMinutesOfDay(settings.startMinutes)}
            </Text>
            <Pressable
              onPress={() => adjustStart(15)}
              style={({ pressed }) => [
                styles.stepBtn,
                pressed && styles.pressed,
              ]}
              accessibilityLabel="Increase start time by 15 minutes"
            >
              <Ionicons name="add" size={18} color={COLORS.text} />
            </Pressable>
          </View>
        </View>

        <View style={styles.timeStepperRow}>
          <Text style={styles.stepperLabel}>End Time</Text>
          <View style={styles.stepperControls}>
            <Pressable
              onPress={() => adjustEnd(-15)}
              style={({ pressed }) => [
                styles.stepBtn,
                pressed && styles.pressed,
              ]}
              accessibilityLabel="Decrease end time by 15 minutes"
            >
              <Ionicons name="remove" size={18} color={COLORS.text} />
            </Pressable>
            <Text style={styles.timeValue}>
              {formatMinutesOfDay(settings.endMinutes)}
            </Text>
            <Pressable
              onPress={() => adjustEnd(15)}
              style={({ pressed }) => [
                styles.stepBtn,
                pressed && styles.pressed,
              ]}
              accessibilityLabel="Increase end time by 15 minutes"
            >
              <Ionicons name="add" size={18} color={COLORS.text} />
            </Pressable>
          </View>
        </View>
      </View>

      {/* Interval Card */}
      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Reminder Interval</Text>
          <Text style={styles.sectionValue}>Every {settings.intervalMinutes} min</Text>
        </View>

        <View style={styles.presetRow}>
          {INTERVAL_PRESETS.map((minutes) => {
            const selected = settings.intervalMinutes === minutes;
            return (
              <Pressable
                key={minutes}
                onPress={() => onUpdateSettings({ intervalMinutes: minutes })}
                style={({ pressed }) => [
                  styles.intervalChip,
                  selected && styles.presetChipSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.presetChipText,
                    selected && styles.presetChipTextSelected,
                  ]}
                >
                  {minutes}m
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.timeStepperRow}>
          <Text style={styles.stepperLabel}>Fine-tune interval</Text>
          <View style={styles.stepperControls}>
            <Pressable
              onPress={() => adjustInterval(-5)}
              style={({ pressed }) => [
                styles.stepBtn,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="remove" size={18} color={COLORS.text} />
            </Pressable>
            <Text style={styles.compactValue}>{settings.intervalMinutes} min</Text>
            <Pressable
              onPress={() => adjustInterval(5)}
              style={({ pressed }) => [
                styles.stepBtn,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="add" size={18} color={COLORS.text} />
            </Pressable>
          </View>
        </View>
      </View>

      {/* Active Days & Daily Goal */}
      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Days</Text>
          <View style={styles.quickDayLinks}>
            <Pressable
              onPress={() =>
                onUpdateSettings({ activeDays: [0, 1, 2, 3, 4, 5, 6] })
              }
            >
              <Text style={styles.quickLinkText}>Every day</Text>
            </Pressable>
            <Text style={styles.quickLinkDot}>•</Text>
            <Pressable
              onPress={() => onUpdateSettings({ activeDays: [1, 2, 3, 4, 5] })}
            >
              <Text style={styles.quickLinkText}>Weekdays</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.daysRow}>
          {WEEKDAY_LABELS.map(({ day, single, short }) => {
            const active = settings.activeDays.includes(day);
            return (
              <Pressable
                key={day}
                onPress={() => toggleWeekday(day)}
                style={({ pressed }) => [
                  styles.dayCircle,
                  active && styles.dayCircleActive,
                  pressed && styles.pressed,
                ]}
                accessibilityLabel={`${short}, ${active ? 'active' : 'inactive'}`}
              >
                <Text
                  style={[
                    styles.dayCircleText,
                    active && styles.dayCircleTextActive,
                  ]}
                >
                  {single}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.divider} />

        <View style={styles.timeStepperRow}>
          <View>
            <Text style={styles.stepperLabel}>Daily Stretch Goal</Text>
            <Text style={styles.rowSubtitle}>
              Out of {dailySlots.length} reminders per day
            </Text>
          </View>
          <View style={styles.stepperControls}>
            <Pressable
              onPress={() =>
                onUpdateSettings({
                  dailyGoal: Math.max(1, settings.dailyGoal - 1),
                })
              }
              style={({ pressed }) => [
                styles.stepBtn,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="remove" size={18} color={COLORS.text} />
            </Pressable>
            <Text style={styles.compactValue}>{settings.dailyGoal}</Text>
            <Pressable
              onPress={() =>
                onUpdateSettings({
                  dailyGoal: Math.min(20, settings.dailyGoal + 1),
                })
              }
              style={({ pressed }) => [
                styles.stepBtn,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons name="add" size={18} color={COLORS.text} />
            </Pressable>
          </View>
        </View>
      </View>

      {/* Quick Actions & Full Slot Preview */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Controls & Preview</Text>

        <View style={styles.actionBtnRow}>
          <Pressable
            onPress={onTogglePauseToday}
            style={({ pressed }) => [
              styles.secondaryBtn,
              isPausedToday && styles.secondaryBtnActive,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name={isPausedToday ? 'play-outline' : 'moon-outline'}
              size={16}
              color={isPausedToday ? COLORS.white : COLORS.text}
            />
            <Text
              style={[
                styles.secondaryBtnText,
                isPausedToday && styles.secondaryBtnTextActive,
              ]}
            >
              {isPausedToday ? 'Resume Today' : 'Pause Rest of Today'}
            </Text>
          </Pressable>

          <Pressable
            onPress={onTestNotification}
            style={({ pressed }) => [
              styles.secondaryBtn,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="paper-plane-outline" size={16} color={COLORS.primary} />
            <Text style={[styles.secondaryBtnText, { color: COLORS.primary }]}>
              Test Alert (3s)
            </Text>
          </Pressable>
        </View>

        <Text style={styles.previewLabel}>
          Scheduled times ({dailySlots.length} per active day)
        </Text>
        <View style={styles.slotGrid}>
          {dailySlots.map((slot, index) => (
            <View key={`${slot.totalMinutes}-${index}`} style={styles.slotPill}>
              <Text style={styles.slotPillText}>
                {formatTime(slot.hour, slot.minute)}
              </Text>
            </View>
          ))}
        </View>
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
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.md,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  switchTextWrap: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  rowSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.border,
  },
  permissionRowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.warningLight,
    padding: SPACING.md,
    borderRadius: RADII.md,
  },
  permissionRowText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.warning,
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
  sectionValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  presetRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    flexWrap: 'wrap',
  },
  presetChip: {
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  intervalChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  presetChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  presetChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  presetChipTextSelected: {
    color: COLORS.white,
  },
  timeStepperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepperLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeValue: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    minWidth: 82,
    textAlign: 'center',
  },
  compactValue: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    minWidth: 56,
    textAlign: 'center',
  },
  quickDayLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  quickLinkText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  quickLinkDot: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  dayCircle: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: 42,
    borderRadius: 21,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayCircleActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  dayCircleText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  dayCircleTextActive: {
    color: COLORS.white,
  },
  actionBtnRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  secondaryBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  secondaryBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  secondaryBtnTextActive: {
    color: COLORS.white,
  },
  previewLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginTop: 2,
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  slotPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  slotPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  pressed: {
    opacity: 0.72,
  },
});
