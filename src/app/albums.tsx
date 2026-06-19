import React, { useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  FlatList,
  useColorScheme,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

import { useDeviceMedia } from '@/hooks/use-device-media';
import { MOCK_MEDIA_ITEMS } from '@/constants/mockData';
import { Spacing, MaxContentWidth } from '@/constants/theme';

interface AlbumData {
  name: string;
  count: number;
  coverUri: string;
}

export default function AlbumsScreen() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const router = useRouter();
  
  const { deviceAlbums, permissionStatus } = useDeviceMedia();

  const colors = {
    background: isDark ? '#0F0F12' : '#F6F6F9',
    cardBackground: isDark ? '#1C1C1E' : '#FFFFFF',
    text: isDark ? '#FFFFFF' : '#1C1C1E',
    textSecondary: isDark ? '#AEAEB2' : '#8E8E93',
  };

  const albumsList = useMemo((): AlbumData[] => {
    const hasAccess = permissionStatus === 'granted' || permissionStatus === 'limited';
    if (Platform.OS !== 'web' && hasAccess) {
      return deviceAlbums;
    }

    const map: Record<string, { count: number; coverUri: string }> = {};

    MOCK_MEDIA_ITEMS.forEach((item) => {
      if (!map[item.album]) {
        map[item.album] = {
          count: 0,
          coverUri: item.uri, // Use the first image encountered as cover
        };
      }
      map[item.album].count += 1;
    });

    return Object.entries(map).map(([name, data]) => ({
      name,
      count: data.count,
      coverUri: data.coverUri,
    }));
  }, [permissionStatus, deviceAlbums]);

  const handleAlbumPress = (albumName: string) => {
    // Navigate back to the Photos tab and pass the album filter in the query params
    router.push({
      pathname: '/',
      params: { album: albumName },
    });
  };

  return (
    <View style={[styles.mainContainer, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Albums</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Your Organized Collections
          </Text>
        </View>

        {/* Albums Grid */}
        <FlatList
          data={albumsList}
          keyExtractor={(item) => item.name}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.gridScrollContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => handleAlbumPress(item.name)}
              style={({ pressed }) => [
                styles.gridTile,
                { backgroundColor: colors.cardBackground },
                pressed && styles.tilePressed,
              ]}
            >
              <Image
                source={{ uri: item.coverUri }}
                style={styles.tileImage}
                contentFit="cover"
                transition={200}
              />
              {/* Folder Icon and text overlay */}
              <View style={styles.tileOverlay}>
                <View style={styles.titleRow}>
                  <Svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                  </Svg>
                  <Text numberOfLines={1} style={styles.tileTitle}>
                    {item.name}
                  </Text>
                </View>
                <Text style={styles.tileSubtitle}>
                  {item.count} {item.count === 1 ? 'photo' : 'photos'}
                </Text>
              </View>
            </Pressable>
          )}
        />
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
  gridRow: {
    justifyContent: 'space-between',
    marginBottom: Spacing.three,
  },
  gridScrollContent: {
    paddingBottom: 100,
  },
  gridTile: {
    width: '48.5%',
    aspectRatio: 0.85, // Slightly portrait cards for folders look
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 4,
  },
  tilePressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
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
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    backdropFilter: 'blur(6px)', // Web support
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tileTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  tileSubtitle: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 4,
    marginLeft: 22, // Align under the title text (skipping folder icon)
  },
});
