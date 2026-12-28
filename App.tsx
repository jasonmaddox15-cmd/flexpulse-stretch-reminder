import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, RADII, SPACING } from './src/constants/theme';
import { useStretchApp } from './src/hooks/useStretchApp';
import { ProgressScreen } from './src/screens/ProgressScreen';
import { ScheduleScreen } from './src/screens/ScheduleScreen';
import { TodayScreen } from './src/screens/TodayScreen';

type TabKey = 'today' | 'progress' | 'schedule';

function MainApp() {
  const [activeTab, setActiveTab] = useState<TabKey>('today');
  const app = useStretchApp();

  if (!app.isLoaded) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      <View style={styles.screenContainer}>
        <View style={styles.responsiveColumn}>
          {activeTab === 'today' && (
            <TodayScreen
              settings={app.settings}
              todayKey={app.todayKey}
              dailySlots={app.dailySlots}
              completedSlotKeys={app.completedSlotKeys}
              isPausedToday={app.isPausedToday}
              nextReminderDate={app.nextReminderDate}
              now={app.now}
              streakSummary={app.streakSummary}
              permissionStatus={app.permissionStatus}
              onToggleEnabled={app.toggleEnabled}
              onTogglePauseToday={app.togglePauseToday}
              onSnooze={app.snoozeReminder}
              onEnablePermissions={app.enablePermissions}
              onToggleSlotDone={app.toggleSlotDone}
              onOpenSchedule={() => setActiveTab('schedule')}
            />
          )}

          {activeTab === 'progress' && (
            <ProgressScreen
              logs={app.logs}
              streakSummary={app.streakSummary}
              now={app.now}
            />
          )}

          {activeTab === 'schedule' && (
            <ScheduleScreen
              settings={app.settings}
              dailySlots={app.dailySlots}
              isPausedToday={app.isPausedToday}
              permissionStatus={app.permissionStatus}
              syncResult={app.syncResult}
              onUpdateSettings={app.updateSettings}
              onTogglePauseToday={app.togglePauseToday}
              onTestNotification={app.triggerTestNotification}
              onEnablePermissions={app.enablePermissions}
              onEnableExactAlarms={app.enableExactAlarms}
            />
          )}

          {app.toastMessage && (
            <View style={styles.toast} pointerEvents="none">
              <Ionicons
                name="checkmark-circle"
                size={16}
                color={COLORS.primaryLight}
              />
              <Text style={styles.toastText}>{app.toastMessage}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Bottom Tab Bar */}
      <SafeAreaView style={styles.tabBarSafe} edges={['bottom']}>
        <View style={styles.tabBarOuter}>
          <View style={styles.tabBar}>
            <TabButton
              label="Today"
              icon="sunny"
              iconOutline="sunny-outline"
              active={activeTab === 'today'}
              onPress={() => setActiveTab('today')}
            />
            <TabButton
              label="Progress"
              icon="flame"
              iconOutline="flame-outline"
              active={activeTab === 'progress'}
              onPress={() => setActiveTab('progress')}
            />
            <TabButton
              label="Schedule"
              icon="alarm"
              iconOutline="alarm-outline"
              active={activeTab === 'schedule'}
              onPress={() => setActiveTab('schedule')}
            />
          </View>
        </View>
      </SafeAreaView>
    </SafeAreaView>
  );
}

interface TabButtonProps {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconOutline: keyof typeof Ionicons.glyphMap;
  active: boolean;
  onPress: () => void;
}

function TabButton({
  label,
  icon,
  iconOutline,
  active,
  onPress,
}: TabButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={styles.tabItem}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
    >
      <View style={[styles.tabIconPill, active && styles.tabIconPillActive]}>
        <Ionicons
          name={active ? icon : iconOutline}
          size={21}
          color={active ? COLORS.primary : COLORS.textMuted}
        />
      </View>
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  screenContainer: {
    flex: 1,
    alignItems: 'center',
  },
  responsiveColumn: {
    flex: 1,
    width: '100%',
    maxWidth: 540,
  },
  toast: {
    position: 'absolute',
    bottom: SPACING.md,
    left: SPACING.lg,
    right: SPACING.lg,
    backgroundColor: COLORS.text,
    borderRadius: RADII.md,
    paddingVertical: 12,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  toastText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  tabBarSafe: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  tabBarOuter: {
    alignItems: 'center',
    width: '100%',
  },
  tabBar: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: 540,
    paddingTop: 8,
    paddingBottom: 6,
    paddingHorizontal: SPACING.md,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  tabIconPill: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  tabIconPillActive: {
    backgroundColor: COLORS.primaryLight,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  tabLabelActive: {
    color: COLORS.primaryDark,
    fontWeight: '700',
  },
});
