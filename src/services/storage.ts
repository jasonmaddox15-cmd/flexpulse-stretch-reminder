import AsyncStorage from '@react-native-async-storage/async-storage';
import { ReminderSettings, StretchLogEntry } from '../types';
import { DEFAULT_SETTINGS } from '../utils/schedule';

const SETTINGS_KEY = '@flexpulse/settings_v1';
const LOGS_KEY = '@flexpulse/logs_v1';

export async function loadSettings(): Promise<ReminderSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<ReminderSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      activeDays: Array.isArray(parsed.activeDays)
        ? parsed.activeDays
        : DEFAULT_SETTINGS.activeDays,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings: ReminderSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage write errors gracefully
  }
}

export async function loadStretchLogs(): Promise<StretchLogEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(LOGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StretchLogEntry[]) : [];
  } catch {
    return [];
  }
}

export async function saveStretchLogs(logs: StretchLogEntry[]): Promise<void> {
  try {
    // Keep up to the most recent 1000 stretch logs
    const trimmed = logs.slice(0, 1000);
    await AsyncStorage.setItem(LOGS_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage write errors gracefully
  }
}
