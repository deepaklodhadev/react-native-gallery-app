import React, { useState, useMemo, useEffect } from 'react';
import { useLocalSearchParams } from 'expo-router';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  ScrollView,
  Pressable,
  FlatList,
  Platform,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import Svg, { Path, Circle } from 'react-native-svg';

import ExifBottomSheet from '@/components/ExifBottomSheet';
import MediaFullscreen from '@/components/MediaFullscreen';
import { MOCK_MEDIA_ITEMS, SUGGESTION_CHIPS } from '@/constants/mockData';
import { MediaItem } from '@/types/media';
import { Spacing, MaxContentWidth } from '@/constants/theme';

export default function HomeScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = {
    background: isDark ? '#0F0F12' : '#F6F6F9',
    cardBackground: isDark ? '#1C1C1E' : '#FFFFFF',
    text: isDark ? '#FFFFFF' : '#1C1C1E',
    textSecondary: isDark ? '#AEAEB2' : '#8E8E93',
    inputBackground: isDark ? '#2C2C2E' : '#E5E5EA',
    border: isDark ? '#2C2C2E' : '#E5E5EA',
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItemForExif, setSelectedItemForExif] = useState<MediaItem | null>(null);
  const [isExifVisible, setIsExifVisible] = useState(false);
  const [selectedItemForFullscreen, setSelectedItemForFullscreen] = useState<MediaItem | null>(null);
  const [isFullscreenVisible, setIsFullscreenVisible] = useState(false);

  const params = useLocalSearchParams<{ album?: string }>();

  useEffect(() => {
    if (params.album) {
      const id = requestAnimationFrame(() => {
        setSearchQuery(params.album as string);
      });
      return () => cancelAnimationFrame(id);
    }
  }, [params.album]);

  // Helper to retrieve searchable date keywords for an item
  const getDateRepresentations = (dateString: string): string[] => {
    const parts = dateString.split('-');
    if (parts.length !== 3) return [];
    const year = parts[0];
    const monthNumStr = parts[1];
    const dayNumStr = parts[2];
    const monthNum = parseInt(monthNumStr, 10);
    const dayNum = parseInt(dayNumStr, 10);

    const monthNames = [
      { short: 'jan', full: 'january' },
      { short: 'feb', full: 'february' },
      { short: 'mar', full: 'march' },
      { short: 'apr', full: 'april' },
      { short: 'may', full: 'may' },
      { short: 'jun', full: 'june' },
      { short: 'jul', full: 'july' },
      { short: 'aug', full: 'august' },
      { short: 'sep', full: 'september' },
      { short: 'oct', full: 'october' },
      { short: 'nov', full: 'november' },
      { short: 'dec', full: 'december' },
    ];

    const monthInfo = monthNames[monthNum - 1] || { short: '', full: '' };

    return [
      year,
      monthNumStr,
      String(monthNum),
      dayNumStr,
      String(dayNum),
      monthInfo.short,
      monthInfo.full,
      `${monthInfo.full} ${year}`,
      `${monthInfo.short} ${year}`,
      `${monthNum}/${dayNum}/${year}`,
      `${monthNumStr}/${dayNumStr}/${year}`,
    ];
  };

  // Filtration logic matching filename, location, album, camera, and dates
  const filteredMedia = useMemo(() => {
    const trimmedQuery = searchQuery.trim().toLowerCase();
    if (!trimmedQuery) return MOCK_MEDIA_ITEMS;

    return MOCK_MEDIA_ITEMS.filter((item) => {
      const filenameMatch = item.filename.toLowerCase().includes(trimmedQuery);
      const locationMatch = item.locationName.toLowerCase().includes(trimmedQuery);
      const albumMatch = item.album.toLowerCase().includes(trimmedQuery);
      const cameraMatch = item.exif.cameraModel.toLowerCase().includes(trimmedQuery);

      const dateReps = getDateRepresentations(item.exif.dateTaken);
      const dateMatch = dateReps.some((rep) => rep.toLowerCase().includes(trimmedQuery));

      return filenameMatch || locationMatch || albumMatch || cameraMatch || dateMatch;
    });
  }, [searchQuery]);

  // Open EXIF Sheet with Haptic Feedback
  const handleOpenExif = async (item: MediaItem) => {
    setSelectedItemForExif(item);
    setIsExifVisible(true);
  };

  // Trigger grid tile long-press (600ms threshold)
  const handleTileLongPress = async (item: MediaItem) => {
    if (Platform.OS !== 'web') {
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch (error) {
        console.log('Haptics failed', error);
      }
    }
    handleOpenExif(item);
  };

  // Open Fullscreen View
  const handleOpenFullscreen = (item: MediaItem) => {
    setSelectedItemForFullscreen(item);
    setIsFullscreenVisible(true);
  };

  // suggestion chip tap handler
  const handleChipTap = (chip: string) => {
    if (searchQuery.toLowerCase() === chip.toLowerCase()) {
      setSearchQuery(''); // Toggle off
    } else {
      setSearchQuery(chip); // Toggle on
    }
  };

  return (
    <View style={[styles.mainContainer, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safeArea}>
        {/* Top Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Aura Gallery</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Premium Telemetry Viewer
          </Text>
        </View>

        {/* Dynamic Search Bar */}
        <View style={[styles.searchBarContainer, { backgroundColor: colors.cardBackground }]}>
          <Svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <Circle cx="11" cy="11" r="8" />
            <Path d="M21 21l-4.35-4.35" />
          </Svg>
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search gallery, camera, date, location..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {searchQuery.length > 0 && (
            <Pressable
              onPress={() => setSearchQuery('')}
              style={({ pressed }) => [
                styles.clearButton,
                pressed && { opacity: 0.7 }
              ]}>
              <Svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <Path d="M18 6L6 18M6 6l12 12" />
              </Svg>
            </Pressable>
          )}
        </View>

        {/* Scrolling Suggestion Chips */}
        <View style={styles.chipsContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScrollContent}
          >
            {SUGGESTION_CHIPS.map((chip) => {
              const isActive = searchQuery.toLowerCase() === chip.toLowerCase();
              return (
                <Pressable
                  key={chip}
                  onPress={() => handleChipTap(chip)}
                  style={({ pressed }) => [
                    styles.chip,
                    isActive
                      ? styles.chipActive
                      : { backgroundColor: colors.cardBackground },
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      isActive ? styles.chipTextActive : { color: colors.text },
                    ]}
                  >
                    {chip}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* Media Grid */}
        <FlatList
          data={filteredMedia}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.gridScrollContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke={colors.textSecondary} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <Circle cx="12" cy="12" r="10" />
                <Path d="M8 12h8" />
              </Svg>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {"No photos found matching \"" + searchQuery + "\""}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Pressable
              delayLongPress={600}
              onLongPress={() => handleTileLongPress(item)}
              onPress={() => handleOpenFullscreen(item)}
              style={({ pressed }) => [
                styles.gridTile,
                { backgroundColor: colors.cardBackground },
                pressed && styles.tilePressed,
              ]}
            >
              <Image
                source={{ uri: item.uri }}
                style={styles.tileImage}
                contentFit="cover"
                transition={200}
              />
              {/* Overlay panel */}
              <View style={styles.tileOverlay}>
                <Text numberOfLines={1} style={styles.tileTitle}>
                  {item.filename}
                </Text>
                <View style={styles.tileInfoRow}>
                  <Text numberOfLines={1} style={styles.tileSubtitle}>
                    {item.album} • {item.exif.cameraModel}
                  </Text>
                </View>
              </View>
            </Pressable>
          )}
        />
      </SafeAreaView>

      {/* Standalone Fullscreen View */}
      <MediaFullscreen
        item={selectedItemForFullscreen}
        isVisible={isFullscreenVisible}
        onClose={() => setIsFullscreenVisible(false)}
        onLongPress={handleOpenExif}
      />

      {/* Interactive EXIF Metadata Bottom Sheet */}
      <ExifBottomSheet
        item={selectedItemForExif}
        isVisible={isExifVisible}
        onClose={() => setIsExifVisible(false)}
      />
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
  header: {
    paddingVertical: Spacing.two,
    marginBottom: Spacing.one,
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
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 48,
    marginVertical: Spacing.two,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    fontWeight: '500',
    paddingVertical: 8,
  },
  clearButton: {
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipsContainer: {
    height: 38,
    marginBottom: Spacing.three,
  },
  chipsScrollContent: {
    gap: 8,
    paddingRight: Spacing.four,
  },
  chip: {
    paddingHorizontal: 16,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  chipActive: {
    backgroundColor: '#007AFF', // Rich primary selection color
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: Spacing.three,
  },
  gridScrollContent: {
    paddingBottom: 100,
  },
  gridTile: {
    width: '48.5%',
    aspectRatio: 1,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  tilePressed: {
    opacity: 0.95,
    transform: [{ scale: 0.98 }],
  },
  tileImage: {
    width: '100%',
    height: '100%',
  },
  tileOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  tileTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  tileInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  tileSubtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 10,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
});
