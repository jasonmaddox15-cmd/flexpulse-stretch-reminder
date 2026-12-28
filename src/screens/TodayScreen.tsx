import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ExerciseDiagram } from '../components/ExerciseDiagram';
import {
  buildSlotKey,
  getStretchPromptByIndex,
} from '../constants/stretches';
import { COLORS, RADII, SPACING } from '../constants/theme';
import {
  PermissionState,
  ReminderSettings,
  StreakSummary,
  TimeSlot,
} from '../types';
import {
  formatClockDate,
  formatCountdown,
  formatMinutesOfDay,
  formatTime,
} from '../utils/schedule';

interface TodayScreenProps {
  settings: ReminderSettings;
  todayKey: string;
  dailySlots: TimeSlot[];
  completedSlotKeys: Set<string>;
  isPausedToday: boolean;
  nextReminderDate: Date | null;
  now: Date;
  streakSummary: StreakSummary;
  permissionStatus: PermissionState;
  onToggleEnabled: () => void;
  onTogglePauseToday: () => void;
  onSnooze: (minutes: number) => void;
  onEnablePermissions: () => void;
  onToggleSlotDone: (slotKey: string, routineTitle: string) => void;
  onOpenSchedule: () => void;
}

function formatTimerSeconds(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function TodayScreen({
  settings,
  todayKey,
  dailySlots,
  completedSlotKeys,
  isPausedToday,
  nextReminderDate,
  now,
  streakSummary,
  permissionStatus,
  onToggleEnabled,
  onTogglePauseToday,
  onSnooze,
  onEnablePermissions,
  onToggleSlotDone,
  onOpenSchedule,
}: TodayScreenProps) {
  const currentMinutesOfDay = now.getHours() * 60 + now.getMinutes();

  // Default selected slot = the next upcoming slot today (or the last slot if evening)
  const defaultSlotIndex = useMemo(() => {
    if (dailySlots.length === 0) return 0;
    const upcomingIdx = dailySlots.findIndex(
      (slot) => slot.totalMinutes >= currentMinutesOfDay
    );
    return upcomingIdx === -1 ? dailySlots.length - 1 : upcomingIdx;
  }, [dailySlots, currentMinutesOfDay]);

  const [selectedSlotIndex, setSelectedSlotIndex] =
    useState<number>(defaultSlotIndex);
  const [userPickedSlot, setUserPickedSlot] = useState<boolean>(false);

  useEffect(() => {
    if (!userPickedSlot) {
      setSelectedSlotIndex(defaultSlotIndex);
    }
  }, [defaultSlotIndex, userPickedSlot]);

  const safeSlotIndex = Math.min(
    Math.max(0, selectedSlotIndex),
    Math.max(0, dailySlots.length - 1)
  );
  const selectedSlot = dailySlots[safeSlotIndex];
  const selectedSlotKey = selectedSlot
    ? buildSlotKey(todayKey, selectedSlot.hour, selectedSlot.minute)
    : `${todayKey}@default`;
  const selectedSlotTimeLabel = selectedSlot
    ? formatTime(selectedSlot.hour, selectedSlot.minute)
    : 'Now';

  const regimen = useMemo(
    () => getStretchPromptByIndex(safeSlotIndex),
    [safeSlotIndex]
  );

  const isSlotDone = completedSlotKeys.has(selectedSlotKey);
  const timedExercises = useMemo(
    () => regimen.exercises.filter((ex) => ex.mode === 'time'),
    [regimen.exercises]
  );
  const hasTimedExercise = timedExercises.length > 0;
  const sessionTimerTotal =
    regimen.trackingMode === 'time'
      ? regimen.durationMinutes * 60
      : timedExercises[0]?.timerSeconds ?? 30;

  // Local per-exercise checkmarks keyed by `${slotKey}:${exerciseId}`
  const [checkedExercises, setCheckedExercises] = useState<
    Record<string, boolean>
  >({});
  // Currently expanded exercise ID showing the PT diagram dropdown
  const [expandedExerciseId, setExpandedExerciseId] = useState<string | null>(
    null
  );

  // Compact countdown timer for timed shoulder slots & timed plank sets
  const [secondsLeft, setSecondsLeft] = useState<number>(sessionTimerTotal);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    setTimerRunning(false);
    setSecondsLeft(sessionTimerTotal);
    setExpandedExerciseId(null);
  }, [selectedSlotKey, sessionTimerTotal]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const toggleExerciseCheck = (exerciseId: string) => {
    const key = `${selectedSlotKey}:${exerciseId}`;
    setCheckedExercises((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleToggleSlotDone = () => {
    setTimerRunning(false);
    if (!isSlotDone) {
      // Visually check off all exercises in this slot when marking done
      setCheckedExercises((prev) => {
        const next = { ...prev };
        for (const ex of regimen.exercises) {
          next[`${selectedSlotKey}:${ex.id}`] = true;
        }
        return next;
      });
    }
    onToggleSlotDone(selectedSlotKey, regimen.title);
  };

  const progressRatio = Math.min(
    1,
    streakSummary.todayCount / Math.max(1, streakSummary.dailyGoal)
  );
  const progressPct = Math.round(progressRatio * 100);

  const todayFormatted = now.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const isActive = settings.enabled && !isPausedToday;
  const statusLabel = !settings.enabled
    ? 'Off'
    : isPausedToday
    ? 'Paused'
    : 'Active';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Header */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.dateSubtitle}>{todayFormatted}</Text>
          <Text style={styles.screenTitle}>FlexPulse</Text>
        </View>
        <Pressable
          onPress={onToggleEnabled}
          style={({ pressed }) => [
            styles.statusPill,
            isActive ? styles.statusPillActive : styles.statusPillInactive,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
        >
          <View
            style={[
              styles.statusDot,
              { backgroundColor: isActive ? COLORS.primary : COLORS.textMuted },
            ]}
          />
          <Text
            style={[
              styles.statusPillText,
              { color: isActive ? COLORS.primaryDark : COLORS.textSecondary },
            ]}
          >
            {statusLabel}
          </Text>
        </Pressable>
      </View>

      {/* Permission Prompt Banner (only if needed) */}
      {settings.enabled && permissionStatus !== 'granted' && (
        <View style={styles.permissionBanner}>
          <Ionicons
            name="notifications-off-outline"
            size={18}
            color={COLORS.warning}
          />
          <Text style={styles.permissionText}>
            Allow notifications for {settings.intervalMinutes}-min reminders.
          </Text>
          <Pressable
            onPress={onEnablePermissions}
            style={({ pressed }) => [
              styles.permissionButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.permissionButtonText}>Allow</Text>
          </Pressable>
        </View>
      )}

      {/* Compact Next Reminder Card */}
      <View style={[styles.reminderCard, !isActive && styles.reminderCardMuted]}>
        <View style={styles.reminderTop}>
          <View style={styles.reminderInfo}>
            <Text
              style={[
                styles.reminderEyebrow,
                !isActive && styles.reminderEyebrowMuted,
              ]}
            >
              {isActive
                ? `EVERY ${settings.intervalMinutes} MIN • ${formatMinutesOfDay(
                    settings.startMinutes
                  )} – ${formatMinutesOfDay(settings.endMinutes)}`
                : isPausedToday
                ? 'PAUSED REST OF TODAY'
                : 'REMINDERS OFF'}
            </Text>
            {settings.enabled && nextReminderDate ? (
              <Text
                style={[
                  styles.reminderHeadline,
                  !isActive && styles.reminderHeadlineMuted,
                ]}
              >
                Next in {formatCountdown(nextReminderDate, now)} ·{' '}
                {formatClockDate(nextReminderDate, now)}
              </Text>
            ) : (
              <Text style={styles.reminderHeadlineMuted}>
                Tap Active above to turn reminders back on
              </Text>
            )}
          </View>
          <Pressable
            onPress={onOpenSchedule}
            hitSlop={8}
            style={({ pressed }) => [pressed && styles.pressed]}
            accessibilityLabel="Edit reminder schedule"
          >
            <Ionicons
              name="settings-outline"
              size={20}
              color={isActive ? 'rgba(255,255,255,0.85)' : COLORS.textSecondary}
            />
          </Pressable>
        </View>

        {settings.enabled && (
          <View style={styles.reminderActions}>
            <Pressable
              onPress={() => onSnooze(10)}
              style={({ pressed }) => [
                styles.reminderBtn,
                !isActive && styles.reminderBtnMuted,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="time-outline"
                size={14}
                color={isActive ? COLORS.white : COLORS.text}
              />
              <Text
                style={[
                  styles.reminderBtnText,
                  !isActive && styles.reminderBtnTextMuted,
                ]}
              >
                Snooze 10m
              </Text>
            </Pressable>

            <Pressable
              onPress={onTogglePauseToday}
              style={({ pressed }) => [
                styles.reminderBtn,
                !isActive && styles.reminderBtnMuted,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name={isPausedToday ? 'play-outline' : 'moon-outline'}
                size={14}
                color={isActive ? COLORS.white : COLORS.text}
              />
              <Text
                style={[
                  styles.reminderBtnText,
                  !isActive && styles.reminderBtnTextMuted,
                ]}
              >
                {isPausedToday ? 'Resume Today' : 'Pause Today'}
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Main Card: Daily Progress + Regimen for Each Time */}
      <View style={styles.card}>
        {/* Progress & Streak Header */}
        <View style={styles.progressHeader}>
          <View>
            <Text style={styles.cardEyebrow}>DAILY PROGRESS</Text>
            <View style={styles.progressNumbersRow}>
              <Text style={styles.progressCount}>{streakSummary.todayCount}</Text>
              <Text style={styles.progressGoal}>
                / {streakSummary.dailyGoal} goal
              </Text>
            </View>
          </View>

          <View style={styles.streakPill}>
            <Ionicons name="flame" size={16} color={COLORS.accent} />
            <Text style={styles.streakPillValue}>
              {streakSummary.currentStreak}d streak
            </Text>
          </View>
        </View>

        <View style={styles.progressBarTrack}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${Math.max(progressPct, streakSummary.todayCount > 0 ? 6 : 0)}%`,
                backgroundColor: streakSummary.todayGoalMet
                  ? COLORS.success
                  : COLORS.primary,
              },
            ]}
          />
        </View>

        {/* Time Slot Selector Strip */}
        <View style={styles.timeStripWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.timeStrip}
          >
            {dailySlots.map((slot, index) => {
              const slotKey = buildSlotKey(todayKey, slot.hour, slot.minute);
              const done = completedSlotKeys.has(slotKey);
              const selected = index === safeSlotIndex;

              return (
                <Pressable
                  key={slotKey}
                  onPress={() => {
                    setUserPickedSlot(true);
                    setSelectedSlotIndex(index);
                  }}
                  style={({ pressed }) => [
                    styles.timeChip,
                    done && styles.timeChipDone,
                    selected && styles.timeChipSelected,
                    pressed && styles.pressed,
                  ]}
                >
                  {done && (
                    <Ionicons
                      name="checkmark-circle"
                      size={14}
                      color={selected ? COLORS.white : COLORS.primary}
                    />
                  )}
                  <Text
                    style={[
                      styles.timeChipText,
                      done && styles.timeChipTextDone,
                      selected && styles.timeChipTextSelected,
                    ]}
                  >
                    {formatTime(slot.hour, slot.minute)}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Regimen for Selected Time */}
        <View style={styles.regimenSection}>
          <View style={styles.regimenHeader}>
            <View style={styles.regimenTitleWrap}>
              <Text style={styles.regimenSlotLabel}>
                {selectedSlotTimeLabel} Regimen
              </Text>
              <Text style={styles.regimenTitle}>{regimen.title}</Text>
            </View>
            <View style={styles.durationPill}>
              <Text style={styles.durationPillText}>
                {regimen.durationLabel}
              </Text>
            </View>
          </View>

          {/* Simple Exercise Checklist with PT Diagram Dropdown */}
          <View style={styles.checklist}>
            {regimen.exercises.map((exercise) => {
              const checked =
                isSlotDone ||
                Boolean(checkedExercises[`${selectedSlotKey}:${exercise.id}`]);
              const expanded = expandedExerciseId === exercise.id;

              return (
                <View
                  key={exercise.id}
                  style={[
                    styles.checkCard,
                    checked && styles.checkRowDone,
                    expanded && styles.checkCardExpanded,
                  ]}
                >
                  <View style={styles.checkRowInner}>
                    <Pressable
                      onPress={() => toggleExerciseCheck(exercise.id)}
                      style={({ pressed }) => [
                        styles.checkMainTap,
                        pressed && styles.pressed,
                      ]}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked }}
                    >
                      <Ionicons
                        name={checked ? 'checkmark-circle' : 'ellipse-outline'}
                        size={22}
                        color={checked ? COLORS.primary : COLORS.textMuted}
                      />
                      <Text
                        style={[
                          styles.exerciseName,
                          checked && styles.exerciseNameDone,
                        ]}
                      >
                        {exercise.name}
                      </Text>
                      <View
                        style={[
                          styles.prescriptionBadge,
                          exercise.mode === 'reps'
                            ? styles.prescriptionReps
                            : styles.prescriptionTime,
                        ]}
                      >
                        <Text
                          style={[
                            styles.prescriptionText,
                            exercise.mode === 'reps'
                              ? styles.prescriptionTextReps
                              : styles.prescriptionTextTime,
                          ]}
                        >
                          {exercise.prescription}
                        </Text>
                      </View>
                    </Pressable>

                    <Pressable
                      onPress={() =>
                        setExpandedExerciseId((prev) =>
                          prev === exercise.id ? null : exercise.id
                        )
                      }
                      hitSlop={8}
                      style={({ pressed }) => [
                        styles.chevronBtn,
                        expanded && styles.chevronBtnActive,
                        pressed && styles.pressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`${
                        expanded ? 'Hide' : 'Show'
                      } diagram for ${exercise.name}`}
                    >
                      <Ionicons
                        name={expanded ? 'chevron-up' : 'chevron-down'}
                        size={16}
                        color={expanded ? COLORS.primary : COLORS.textSecondary}
                      />
                    </Pressable>
                  </View>

                  {expanded && (
                    <View style={styles.diagramDropdown}>
                      <ExerciseDiagram exerciseId={exercise.id} />
                      <Text style={styles.diagramCue}>{exercise.cue}</Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>

          {/* Compact Timer — for timed shoulder sessions & timed plank holds */}
          {hasTimedExercise && (
            <View style={styles.timerBar}>
              <View style={styles.timerReadout}>
                <Ionicons
                  name="timer-outline"
                  size={16}
                  color={COLORS.primary}
                />
                <Text style={styles.timerClock}>
                  {formatTimerSeconds(secondsLeft)}
                </Text>
              </View>
              <View style={styles.timerControls}>
                <Pressable
                  onPress={() => {
                    if (secondsLeft === 0) {
                      setSecondsLeft(sessionTimerTotal);
                      setTimerRunning(true);
                    } else {
                      setTimerRunning((prev) => !prev);
                    }
                  }}
                  style={({ pressed }) => [
                    styles.timerBtn,
                    timerRunning && styles.timerBtnActive,
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons
                    name={timerRunning ? 'pause' : 'play'}
                    size={13}
                    color={timerRunning ? COLORS.white : COLORS.primaryDark}
                  />
                  <Text
                    style={[
                      styles.timerBtnText,
                      timerRunning && styles.timerBtnTextActive,
                    ]}
                  >
                    {timerRunning ? 'Pause' : 'Start Timer'}
                  </Text>
                </Pressable>
                {(timerRunning || secondsLeft !== sessionTimerTotal) && (
                  <Pressable
                    onPress={() => {
                      setTimerRunning(false);
                      setSecondsLeft(sessionTimerTotal);
                    }}
                    style={({ pressed }) => [
                      styles.timerResetBtn,
                      pressed && styles.pressed,
                    ]}
                    accessibilityLabel="Reset timer"
                  >
                    <Ionicons
                      name="refresh-outline"
                      size={15}
                      color={COLORS.textSecondary}
                    />
                  </Pressable>
                )}
              </View>
            </View>
          )}
        </View>

        {/* Simple Mark Done / Undo Button */}
        <Pressable
          onPress={handleToggleSlotDone}
          style={({ pressed }) => [
            styles.doneButton,
            isSlotDone && styles.doneButtonCompleted,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons
            name={isSlotDone ? 'checkmark-circle' : 'checkmark-circle-outline'}
            size={20}
            color={isSlotDone ? COLORS.primaryDark : COLORS.white}
          />
          <Text
            style={[
              styles.doneButtonText,
              isSlotDone && styles.doneButtonTextCompleted,
            ]}
          >
            {isSlotDone
              ? `${selectedSlotTimeLabel} Done ✓  (Tap to undo)`
              : `Mark ${selectedSlotTimeLabel} Done`}
          </Text>
        </Pressable>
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
    gap: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  dateSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  statusPillActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: '#C5E3D7',
  },
  statusPillInactive: {
    backgroundColor: COLORS.surfaceSubtle,
    borderColor: COLORS.border,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  permissionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warningLight,
    borderColor: '#F3D6A4',
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    gap: SPACING.sm,
  },
  permissionText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },
  permissionButton: {
    backgroundColor: COLORS.warning,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.sm,
  },
  permissionButtonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 12,
  },
  reminderCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  reminderCardMuted: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  reminderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  reminderInfo: {
    flex: 1,
    gap: 3,
  },
  reminderEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
    color: COLORS.primaryLight,
  },
  reminderEyebrowMuted: {
    color: COLORS.textMuted,
  },
  reminderHeadline: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.white,
  },
  reminderHeadlineMuted: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  reminderActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  reminderBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingVertical: 9,
    borderRadius: RADII.sm,
  },
  reminderBtnMuted: {
    backgroundColor: COLORS.surfaceSubtle,
  },
  reminderBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
  reminderBtnTextMuted: {
    color: COLORS.text,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: COLORS.textMuted,
    marginBottom: 2,
  },
  progressNumbersRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 5,
  },
  progressCount: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.6,
  },
  progressGoal: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.accentLight,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.pill,
  },
  streakPillValue: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: COLORS.surfaceSubtle,
    borderRadius: RADII.pill,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: RADII.pill,
  },
  timeStripWrap: {
    marginHorizontal: -4,
  },
  timeStrip: {
    gap: 8,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  timeChipDone: {
    backgroundColor: COLORS.primaryLight,
    borderColor: '#BFDCD1',
  },
  timeChipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  timeChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  timeChipTextDone: {
    color: COLORS.primaryDark,
  },
  timeChipTextSelected: {
    color: COLORS.white,
  },
  regimenSection: {
    backgroundColor: COLORS.bg,
    borderRadius: RADII.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: SPACING.md,
  },
  regimenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  regimenTitleWrap: {
    flex: 1,
    gap: 2,
  },
  regimenSlotLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: COLORS.primary,
  },
  regimenTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  durationPill: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  durationPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  checklist: {
    gap: 8,
  },
  checkCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.sm,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    overflow: 'hidden',
  },
  checkCardExpanded: {
    borderColor: '#BFDCD1',
  },
  checkRowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    paddingLeft: 12,
    paddingRight: 8,
    gap: 6,
  },
  checkMainTap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 2,
  },
  checkRowDone: {
    backgroundColor: '#F1F8F5',
    borderColor: '#CDE4DA',
  },
  chevronBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronBtnActive: {
    backgroundColor: COLORS.primaryLight,
  },
  diagramDropdown: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    paddingTop: 2,
    gap: 8,
  },
  diagramCue: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
  },
  exerciseName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    lineHeight: 19,
  },
  exerciseNameDone: {
    color: COLORS.textSecondary,
    textDecorationLine: 'line-through',
  },
  prescriptionBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  prescriptionReps: {
    backgroundColor: COLORS.primaryLight,
  },
  prescriptionTime: {
    backgroundColor: COLORS.accentLight,
  },
  prescriptionText: {
    fontSize: 11,
    fontWeight: '700',
  },
  prescriptionTextReps: {
    color: COLORS.primaryDark,
  },
  prescriptionTextTime: {
    color: COLORS.accent,
  },
  timerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  timerReadout: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timerClock: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
    fontVariant: ['tabular-nums'],
  },
  timerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  timerBtnActive: {
    backgroundColor: COLORS.primary,
  },
  timerBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  timerBtnTextActive: {
    color: COLORS.white,
  },
  timerResetBtn: {
    padding: 6,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.surfaceSubtle,
  },
  doneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADII.md,
  },
  doneButtonCompleted: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: '#BBDAD0',
  },
  doneButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
  doneButtonTextCompleted: {
    color: COLORS.primaryDark,
  },
  pressed: {
    opacity: 0.72,
  },
});
