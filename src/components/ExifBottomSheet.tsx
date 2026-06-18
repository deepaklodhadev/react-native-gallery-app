import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Dimensions,
  Platform,
  useColorScheme,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
} from 'react-native-reanimated';
import * as Clipboard from 'expo-clipboard';
import Svg, { Path, Circle } from 'react-native-svg';
import { MediaItem } from '../types/media';
import { Spacing } from '../constants/theme';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ExifBottomSheetProps {
  item: MediaItem | null;
  isVisible: boolean;
  onClose: () => void;
}

export default function ExifBottomSheet({ item, isVisible, onClose }: ExifBottomSheetProps) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = {
    background: isDark ? '#1C1C1E' : '#FFFFFF',
    text: isDark ? '#FFFFFF' : '#000000',
    textSecondary: isDark ? '#AEAEB2' : '#8E8E93',
    border: isDark ? '#38383A' : '#E5E5EA',
    overlay: 'rgba(0, 0, 0, 0.5)',
  };

  const translateY = useSharedValue(SCREEN_HEIGHT);
  const opacity = useSharedValue(0);

  // Pulsing animation for the GPS dot
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(2.2, { duration: 1200 }),
      -1,
      false
    );
  }, [pulse]);

  const pulseStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: pulse.value }],
      opacity: 1 - (pulse.value - 1) / 1.2,
    };
  });

  // Clipboard Copied State and Animation
  const [copied, setCopied] = useState(false);
  const copyScale = useSharedValue(1);

  const handleCopy = async () => {
    if (!item) return;
    const { exif, filename, format, locationName } = item;
    const textToCopy = `Image: ${filename} (${format})
Location: ${locationName}
Date: ${exif.dateTaken}
Camera: ${exif.cameraModel}
EXIF Details:
- Shutter Speed: ${exif.exposure}
- Aperture: ${exif.aperture}
- ISO: ${exif.iso}
- Focal Length: ${exif.focalLength}
- GPS: [${exif.latitude}, ${exif.longitude}]`;

    await Clipboard.setStringAsync(textToCopy);
    setCopied(true);
    copyScale.value = 1.2;
    copyScale.value = withSpring(1);

    setTimeout(() => {
      setCopied(false);
    }, 2500);
  };

  const copyButtonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: copyScale.value }],
    };
  });

  // Manage visibility transitions
  useEffect(() => {
    if (isVisible) {
      opacity.value = withTiming(1, { duration: 250 });
      translateY.value = withSpring(0, { damping: 15 });
    } else {
      opacity.value = withTiming(0, { duration: 200 });
      translateY.value = withTiming(SCREEN_HEIGHT, { duration: 250 });
    }
  }, [isVisible, opacity, translateY]);

  const overlayAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      pointerEvents: isVisible ? 'auto' : 'none',
    };
  });

  const sheetAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  if (!item) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={isVisible ? 'auto' : 'none'}>
      {/* Backdrop overlay */}
      <Animated.View style={[styles.overlay, { backgroundColor: colors.overlay }, overlayAnimatedStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      {/* Slide up bottom sheet */}
      <Animated.View style={[styles.sheet, { backgroundColor: colors.background }, sheetAnimatedStyle]}>
        <View style={[styles.dragHandle, { backgroundColor: isDark ? '#3A3A3C' : '#E5E5EA' }]} />

        {/* Header Section */}
        <View style={styles.header}>
          <View style={[styles.iconContainer, { backgroundColor: isDark ? '#2C2C2E' : '#F2F2F7' }]}>
            <Svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={colors.text} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
              <Circle cx="12" cy="13" r="3" />
            </Svg>
          </View>
          <View style={styles.headerText}>
            <Text numberOfLines={1} style={[styles.filename, { color: colors.text }]}>{item.filename}</Text>
            <Text style={[styles.format, { color: colors.textSecondary }]}>{item.format} Format</Text>
          </View>
        </View>

        {/* Parameter Grid: Shutter speed, Aperture size, ISO sensitivity, Focal length */}
        <View style={styles.grid}>
          {/* Shutter Speed (Cyan Theme) */}
          <View style={[styles.chip, styles.cyanChip, isDark && styles.cyanChipDark]}>
            <Text style={[styles.chipLabel, styles.cyanText]}>Shutter</Text>
            <Text style={[styles.chipVal, styles.cyanVal]}>{item.exif.exposure}</Text>
          </View>

          {/* Aperture (Emerald Green Theme) */}
          <View style={[styles.chip, styles.greenChip, isDark && styles.greenChipDark]}>
            <Text style={[styles.chipLabel, styles.greenText]}>Aperture</Text>
            <Text style={[styles.chipVal, styles.greenVal]}>{item.exif.aperture}</Text>
          </View>

          {/* ISO (Indigo Purple Theme) */}
          <View style={[styles.chip, styles.purpleChip, isDark && styles.purpleChipDark]}>
            <Text style={[styles.chipLabel, styles.purpleText]}>ISO</Text>
            <Text style={[styles.chipVal, styles.purpleVal]}>{item.exif.iso}</Text>
          </View>

          {/* Focal Length (Amber Orange Theme) */}
          <View style={[styles.chip, styles.orangeChip, isDark && styles.orangeChipDark]}>
            <Text style={[styles.chipLabel, styles.orangeText]}>Focal Length</Text>
            <Text style={[styles.chipVal, styles.orangeVal]}>{item.exif.focalLength}</Text>
          </View>
        </View>

        {/* Divider */}
        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Geo Tracking Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Location</Text>
          <View style={styles.locationContainer}>
            <View style={styles.locationIconWrapper}>
              {/* Outer pulsing ring */}
              <Animated.View style={[styles.pulseRing, pulseStyle]} />
              {/* Inner location tag icon */}
              <View style={styles.locationDot}>
                <Svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FF453A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <Circle cx="12" cy="10" r="3" fill="#FF453A" />
                </Svg>
              </View>
            </View>
            <View style={styles.locationTextContainer}>
              <Text style={[styles.locationName, { color: colors.text }]}>{item.locationName}</Text>
              <Text style={[styles.coordinates, { color: colors.textSecondary }]}>
                {item.exif.latitude.toFixed(6)}°, {item.exif.longitude.toFixed(6)}°
              </Text>
            </View>
          </View>
        </View>

        {/* Clipboard Action */}
        <Animated.View style={[styles.actionWrapper, copyButtonStyle]}>
          <Pressable
            onPress={handleCopy}
            style={({ pressed }) => [
              styles.copyButton,
              copied ? styles.copyButtonSuccess : { backgroundColor: isDark ? '#2C2C2E' : '#F2F2F7' },
              pressed && { opacity: 0.8 },
            ]}>
            <View style={styles.buttonContent}>
              {copied ? (
                <>
                  <Svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M20 6L9 17l-5-5" />
                  </Svg>
                  <Text style={[styles.copyButtonText, styles.textWhite]}>Copied EXIF!</Text>
                </>
              ) : (
                <>
                  <Svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={colors.text} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <Path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                    <Path d="M9 2h6v4H9z" />
                  </Svg>
                  <Text style={[styles.copyButtonText, { color: colors.text }]}>Copy EXIF Details</Text>
                </>
              )}
            </View>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingBottom: Platform.OS === 'ios' ? 44 : Spacing.four,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 20,
  },
  dragHandle: {
    width: 36,
    height: 5,
    borderRadius: 2.5,
    alignSelf: 'center',
    marginBottom: Spacing.two,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.three,
    marginTop: Spacing.one,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.two,
  },
  headerText: {
    flex: 1,
    justifyContent: 'center',
  },
  filename: {
    fontSize: 16,
    fontWeight: '600',
  },
  format: {
    fontSize: 12,
    marginTop: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginBottom: Spacing.three,
  },
  chip: {
    flex: 1,
    minWidth: '45%',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  chipLabel: {
    fontSize: 11,
    textTransform: 'uppercase',
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  chipVal: {
    fontSize: 15,
    fontWeight: '700',
  },
  
  // Custom chip colors
  cyanChip: { backgroundColor: '#E0F7FA' },
  cyanChipDark: { backgroundColor: 'rgba(0, 96, 100, 0.2)' },
  cyanText: { color: '#006064' },
  cyanVal: { color: '#00838F' },

  greenChip: { backgroundColor: '#E8F5E9' },
  greenChipDark: { backgroundColor: 'rgba(27, 94, 32, 0.2)' },
  greenText: { color: '#1B5E20' },
  greenVal: { color: '#2E7D32' },

  purpleChip: { backgroundColor: '#E8EAF6' },
  purpleChipDark: { backgroundColor: 'rgba(26, 35, 126, 0.2)' },
  purpleText: { color: '#1A237E' },
  purpleVal: { color: '#283593' },

  orangeChip: { backgroundColor: '#FFF8E1' },
  orangeChipDark: { backgroundColor: 'rgba(230, 81, 0, 0.2)' },
  orangeText: { color: '#E65100' },
  orangeVal: { color: '#F57C00' },

  divider: {
    height: 1,
    marginVertical: Spacing.two,
  },
  section: {
    marginVertical: Spacing.two,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.two,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationIconWrapper: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.two,
  },
  locationDot: {
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  pulseRing: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 69, 58, 0.3)',
    zIndex: 1,
  },
  locationTextContainer: {
    flex: 1,
  },
  locationName: {
    fontSize: 14,
    fontWeight: '600',
  },
  coordinates: {
    fontSize: 12,
    marginTop: 2,
  },
  actionWrapper: {
    marginTop: Spacing.three,
  },
  copyButton: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyButtonSuccess: {
    backgroundColor: '#34C759',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  copyButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  textWhite: {
    color: '#FFFFFF',
  },
});
