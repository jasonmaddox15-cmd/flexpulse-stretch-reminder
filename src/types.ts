export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sun, 6 = Sat

export interface ReminderSettings {
  /** Master toggle for scheduled stretching reminders */
  enabled: boolean;
  /** Start of daytime window in minutes from midnight (default: 420 = 7:00 AM) */
  startMinutes: number;
  /** End of daytime window in minutes from midnight (default: 1260 = 9:00 PM) */
  endMinutes: number;
  /** Minutes between reminders (default: 45) */
  intervalMinutes: number;
  /** Active days of week (0 = Sunday .. 6 = Saturday) */
  activeDays: Weekday[];
  /** Target number of stretches per day */
  dailyGoal: number;
  /** Optional ISO timestamp until which reminders are temporarily paused (e.g., rest of today) */
  pausedUntilIso: string | null;
  /** Optional ISO timestamp of an active one-off snooze reminder */
  snoozedUntilIso: string | null;
  /** Play sound with notifications */
  soundEnabled: boolean;
}

export interface TimeSlot {
  hour: number;
  minute: number;
  totalMinutes: number;
}

export type StretchCategory = 'hip-pt' | 'shoulder' | 'combo';

export type TrackingMode = 'reps' | 'time' | 'mixed';

export interface ExerciseItem {
  id: string;
  name: string;
  mode: 'reps' | 'time';
  /** Display target, e.g. "2 × 10–15 reps" or "45s / side" */
  prescription: string;
  /** Short physical-therapy form cue shown inside the diagram dropdown */
  cue: string;
  /** Number of sets for rep-based exercises (default 2) */
  sets?: number;
  /** Timer duration in seconds for time-based exercises */
  timerSeconds?: number;
}

export interface StretchPrompt {
  id: string;
  title: string;
  category: StretchCategory;
  trackingMode: TrackingMode;
  focusArea: string;
  durationMinutes: number;
  durationLabel: string;
  instruction: string;
  exercises: ExerciseItem[];
  notificationBody: string;
}

export interface StretchLogEntry {
  id: string;
  /** Local YYYY-MM-DD key */
  dateKey: string;
  /** Optional schedule slot key e.g. "2026-12-28@08:30" */
  slotKey?: string;
  /** ISO timestamp when logged */
  timestampIso: string;
  /** Name of the stretch performed */
  stretchTitle: string;
  /** Whether logged from a notification action or inside the app */
  source: 'app' | 'notification';
}

export interface DayStats {
  dateKey: string;
  date: Date;
  count: number;
  dailyGoal: number;
  goalMet: boolean;
  progress: number;
}

export interface StreakSummary {
  /** Consecutive active days with at least 1 stretch logged */
  currentStreak: number;
  /** Consecutive days hitting the full daily goal */
  goalStreak: number;
  /** Longest ever active-day streak */
  longestStreak: number;
  /** Number of stretches logged today */
  todayCount: number;
  /** Daily goal target */
  dailyGoal: number;
  /** Whether today's goal has been met */
  todayGoalMet: boolean;
  /** Total stretches logged all-time */
  totalStretches: number;
  /** Active days in the last 7 days (0..7) */
  activeDaysLast7: number;
  /** Average progress percentage over the last 7 days (0..100) */
  weeklyCompletionRate: number;
}

export type PermissionState = 'granted' | 'denied' | 'undetermined' | 'unsupported';

export type ScheduleStrategy = 'none' | 'daily' | 'weekly' | 'date-queue' | 'web-fallback';

export interface NotificationSyncResult {
  scheduledCount: number;
  strategy: ScheduleStrategy;
  permissionStatus: PermissionState;
  exactAlarmsGranted: boolean;
}
