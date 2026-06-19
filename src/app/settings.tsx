import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Switch,
  Platform,
  useColorScheme,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Svg, { Path, Rect } from 'react-native-svg';

import { Spacing, MaxContentWidth } from '@/constants/theme';
import { useDeviceMedia } from '@/hooks/use-device-media';
import { MOCK_MEDIA_ITEMS } from '@/constants/mockData';

export default function SettingsScreen() {
  const systemScheme = useColorScheme();
  const isDark = systemScheme === 'dark';

  const { deviceMedia, permissionStatus } = useDeviceMedia();

  const hasAccess = permissionStatus === 'granted' || permissionStatus === 'limited';
  const totalCount = Platform.OS !== 'web' && hasAccess
    ? deviceMedia.length
    : MOCK_MEDIA_ITEMS.length;

  const colors = {
    background: isDark ? '#0F0F12' : '#F6F6F9',
    cardBackground: isDark ? '#1C1C1E' : '#FFFFFF',
    text: isDark ? '#FFFFFF' : '#1C1C1E',
    textSecondary: isDark ? '#AEAEB2' : '#8E8E93',
    accent: '#007AFF',
    border: isDark ? '#2C2C2E' : '#E5E5EA',
    danger: '#FF3B30',
  };

  const [themePref, setThemePref] = useState<'system' | 'light' | 'dark'>('system');
  const [secureFolderEnabled, setSecureFolderEnabled] = useState(false);
  const [cloudSyncEnabled, setCloudSyncEnabled] = useState(true);

  const handleSecureFolderToggle = async (val: boolean) => {
    setSecureFolderEnabled(val);
    if (Platform.OS !== 'web') {
      try {
        await Haptics.notificationAsync(
          val
            ? Haptics.NotificationFeedbackType.Success
            : Haptics.NotificationFeedbackType.Warning
        );
      } catch (err) {
        console.log(err);
      }
    }
  };

  const handleSyncToggle = async (val: boolean) => {
    setCloudSyncEnabled(val);
    if (Platform.OS !== 'web') {
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch (err) {
        console.log(err);
      }
    }
  };

  const handleResetGallery = async () => {
    if (Platform.OS !== 'web') {
      try {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      } catch {}
    }

    const confirmReset = () => {
      if (Platform.OS === 'web') {
        alert('Cache cleared and gallery items reset successfully!');
      } else {
        Alert.alert(
          'Reset Cache',
          'Are you sure you want to clear your local image cache and EXIF index?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Reset',
              style: 'destructive',
              onPress: () => {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
                Alert.alert('Reset Success', 'The EXIF telemetry database has been restored.');
              },
            },
          ]
        );
      }
    };
    confirmReset();
  };

  const handleThemeChange = async (pref: 'system' | 'light' | 'dark') => {
    setThemePref(pref);
    if (Platform.OS !== 'web') {
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch {}
    }
  };

  return (
    <View style={[styles.mainContainer, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Settings</Text>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
              Telemetry & Preferences
            </Text>
          </View>

          {/* Storage Telemetry Card */}
          <View style={[styles.card, { backgroundColor: colors.cardBackground }]}>
            <View style={styles.cardHeader}>
              <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={colors.accent} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <Path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                <Path d="M3.27 6.96L12 12.01l8.73-5.05" />
                <Path d="M12 22.08V12" />
              </Svg>
              <Text style={[styles.cardTitle, { color: colors.text }]}>Storage Telemetry</Text>
            </View>
            <View style={styles.storageStatsRow}>
              <Text style={[styles.storageTextLarge, { color: colors.text }]}>1.25 GB</Text>
              <Text style={[styles.storageTextSmall, { color: colors.textSecondary }]}>of 128 GB Used</Text>
            </View>
            <View style={styles.progressContainer}>
              <View style={[styles.progressBarBg, { backgroundColor: isDark ? '#2C2C2E' : '#E5E5EA' }]}>
                <View style={[styles.progressBarFill, { backgroundColor: colors.accent, width: '1.2%' }]} />
              </View>
            </View>
            <Text style={[styles.storageSubText, { color: colors.textSecondary }]}>
              Database stores {totalCount} media frames with full EXIF hardware headers.
            </Text>
          </View>

          {/* Theme Preferences */}
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Theme Preference</Text>
          <View style={[styles.card, styles.rowCard, { backgroundColor: colors.cardBackground }]}>
            <Pressable
              onPress={() => handleThemeChange('system')}
              style={[
                styles.themeOption,
                themePref === 'system' && [styles.themeOptionActive, { borderColor: colors.accent }],
                { backgroundColor: isDark ? '#2C2C2E' : '#F2F2F7' },
              ]}
            >
              <Text style={[styles.themeOptionText, { color: colors.text }]}>System</Text>
            </Pressable>
            <Pressable
              onPress={() => handleThemeChange('light')}
              style={[
                styles.themeOption,
                themePref === 'light' && [styles.themeOptionActive, { borderColor: colors.accent }],
                { backgroundColor: isDark ? '#2C2C2E' : '#F2F2F7' },
              ]}
            >
              <Text style={[styles.themeOptionText, { color: colors.text }]}>Light</Text>
            </Pressable>
            <Pressable
              onPress={() => handleThemeChange('dark')}
              style={[
                styles.themeOption,
                themePref === 'dark' && [styles.themeOptionActive, { borderColor: colors.accent }],
                { backgroundColor: isDark ? '#2C2C2E' : '#F2F2F7' },
              ]}
            >
              <Text style={[styles.themeOptionText, { color: colors.text }]}>Dark</Text>
            </Pressable>
          </View>

          {/* Security & System */}
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Features & Security</Text>
          <View style={[styles.card, { backgroundColor: colors.cardBackground }]}>
            {/* Secure Folder Toggle */}
            <View style={styles.settingRow}>
              <View style={styles.settingRowLeft}>
                <Svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colors.text} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <Rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <Path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </Svg>
                <View style={styles.settingTextCol}>
                  <Text style={[styles.settingName, { color: colors.text }]}>Secure Album Folder</Text>
                  <Text style={[styles.settingDesc, { color: colors.textSecondary }]}>Biometric credentials block entry</Text>
                </View>
              </View>
              <Switch
                value={secureFolderEnabled}
                onValueChange={handleSecureFolderToggle}
                trackColor={{ false: '#767680', true: '#34C759' }}
                thumbColor={Platform.OS === 'ios' ? undefined : '#FFFFFF'}
              />
            </View>

            <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />

            {/* Cloud Sync Toggle */}
            <View style={styles.settingRow}>
              <View style={styles.settingRowLeft}>
                <Svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colors.text} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <Path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                </Svg>
                <View style={styles.settingTextCol}>
                  <Text style={[styles.settingName, { color: colors.text }]}>Cloud Synchronization</Text>
                  <Text style={[styles.settingDesc, { color: colors.textSecondary }]}>Auto-backup metadata details</Text>
                </View>
              </View>
              <Switch
                value={cloudSyncEnabled}
                onValueChange={handleSyncToggle}
                trackColor={{ false: '#767680', true: '#34C759' }}
                thumbColor={Platform.OS === 'ios' ? undefined : '#FFFFFF'}
              />
            </View>
          </View>

          {/* Maintenance */}
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Maintenance</Text>
          <Pressable
            onPress={handleResetGallery}
            style={({ pressed }) => [
              styles.dangerCard,
              { backgroundColor: colors.cardBackground, borderColor: colors.border },
              pressed && { opacity: 0.8 },
            ]}
          >
            <Svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colors.danger} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M3 6h18" />
              <Path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </Svg>
            <Text style={[styles.dangerText, { color: colors.danger }]}>Clear Cache & Reset Database</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    width: '100%',
    paddingHorizontal: Spacing.three,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingVertical: Spacing.two,
    marginBottom: Spacing.three,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 13,
    marginTop: 2,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    marginBottom: Spacing.three,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  storageStatsRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginBottom: 12,
  },
  storageTextLarge: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  storageTextSmall: {
    fontSize: 14,
    fontWeight: '500',
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  storageSubText: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginLeft: 8,
    marginBottom: 10,
    marginTop: Spacing.two,
  },
  rowCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
  },
  themeOption: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  themeOptionActive: {
    borderWidth: 1.5,
  },
  themeOptionText: {
    fontSize: 13,
    fontWeight: '700',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  settingRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    paddingRight: 12,
  },
  settingTextCol: {
    flex: 1,
  },
  settingName: {
    fontSize: 14,
    fontWeight: '600',
  },
  settingDesc: {
    fontSize: 11,
    marginTop: 2,
    fontWeight: '500',
  },
  rowDivider: {
    height: 1,
    marginVertical: 14,
  },
  dangerCard: {
    borderRadius: 20,
    borderWidth: 1.5,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: Spacing.four,
  },
  dangerText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
