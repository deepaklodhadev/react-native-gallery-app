import React from 'react';
import {
  StyleSheet,
  View,
  Pressable,
  Dimensions,
  Platform,
  useColorScheme,
} from 'react-native';
import { Image } from 'expo-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';
import { MediaItem } from '../types/media';
import { Spacing } from '../constants/theme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface MediaFullscreenProps {
  item: MediaItem | null;
  isVisible: boolean;
  onClose: () => void;
  onLongPress: (item: MediaItem) => void;
}

export default function MediaFullscreen({
  item,
  isVisible,
  onClose,
  onLongPress,
}: MediaFullscreenProps) {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const opacity = useSharedValue(0);

  React.useEffect(() => {
    if (isVisible) {
      opacity.value = withTiming(1, { duration: 250 });
    } else {
      opacity.value = withTiming(0, { duration: 200 });
    }
  }, [isVisible, opacity]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
      pointerEvents: isVisible ? 'auto' : 'none',
    };
  });

  if (!item) return null;

  const handleLongPress = async () => {
    // Trigger native device haptic feedback pulse
    if (Platform.OS !== 'web') {
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch (error) {
        console.log('Haptics failed', error);
      }
    }
    onLongPress(item);
  };

  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        styles.container,
        { backgroundColor: isDark ? '#000000' : '#0E0F12' },
        animatedStyle,
      ]}
      pointerEvents={isVisible ? 'auto' : 'none'}
    >
      {/* Tap outside / backdrop close */}
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

      {/* Main Fullscreen Image with custom long-press duration (600ms) */}
      <Pressable
        delayLongPress={600}
        onLongPress={handleLongPress}
        style={styles.imageWrapper}
      >
        <Image
          source={{ uri: item.uri }}
          style={styles.image}
          contentFit="contain"
          transition={200}
        />
      </Pressable>

      {/* Back / Close button positioned at the top left, respecting Safe Area */}
      <View style={[styles.headerActions, { paddingTop: Math.max(insets.top, 16) }]}>
        <Pressable
          onPress={onClose}
          style={({ pressed }) => [
            styles.closeButton,
            { backgroundColor: 'rgba(255, 255, 255, 0.15)' },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <Path d="M19 12H5" />
            <Path d="M12 19l-7-7 7-7" />
          </Svg>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    zIndex: 99,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageWrapper: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  headerActions: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing.four,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    zIndex: 100,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
