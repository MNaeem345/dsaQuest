import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '@/theme/theme';

/** Flickering flame when the streak is alive, grey when it isn't. */
export function StreakFlame({ active, size = 40 }: { active: boolean; size?: number }) {
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (active) {
      pulse.value = withRepeat(withTiming(1, { duration: 700, easing: Easing.inOut(Easing.quad) }), -1, true);
    } else {
      cancelAnimation(pulse);
      pulse.value = 0;
    }
  }, [active, pulse]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + pulse.value * 0.12 }, { rotate: `${(pulse.value - 0.5) * 8}deg` }],
  }));

  return (
    <Animated.View style={style}>
      <Ionicons name="flame" size={size} color={active ? colors.flame : colors.locked} />
    </Animated.View>
  );
}
