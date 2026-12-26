import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors, radius, spring } from '@/theme/theme';

/** progress: 0 → 1 */
export function ProgressBar({
  progress,
  color = colors.success,
  height = 14,
}: {
  progress: number;
  color?: string;
  height?: number;
}) {
  const value = useSharedValue(0);

  useEffect(() => {
    value.value = withSpring(Math.min(1, Math.max(0, progress)), spring);
  }, [progress, value]);

  const fill = useAnimatedStyle(() => ({ width: `${value.value * 100}%` }));

  return (
    <View style={[styles.track, { height }]}>
      <Animated.View style={[styles.fill, { backgroundColor: color }, fill]}>
        <View style={styles.shine} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: { width: '100%', backgroundColor: colors.bg, borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
  shine: {
    position: 'absolute',
    top: 3,
    left: 8,
    right: 8,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
});
