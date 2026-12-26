import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import type { IconName } from '@/content/types';
import { colors, radius, spring } from '@/theme/theme';
import { AppText } from './AppText';

const VARIANTS = {
  primary: [colors.primary, colors.primaryDark],
  success: [colors.success, colors.successDark],
  danger: [colors.danger, colors.dangerDark],
  gold: [colors.gold, colors.goldDark],
  ghost: [colors.card, colors.border],
} as const;

type Props = {
  title: string;
  onPress: () => void;
  variant?: keyof typeof VARIANTS;
  icon?: IconName;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Chunky "3D" button that squishes down when pressed. */
export function GameButton({ title, onPress, variant = 'primary', icon, disabled, style }: Props) {
  const pressed = useSharedValue(0);
  const faceStyle = useAnimatedStyle(() => ({ transform: [{ translateY: pressed.value * 4 }] }));
  const [face, base] = disabled ? [colors.locked, colors.lockedDark] : VARIANTS[variant];
  const textColor = variant === 'gold' || variant === 'success' ? colors.bg : colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPressIn={() => (pressed.value = withSpring(1, spring))}
      onPressOut={() => (pressed.value = withSpring(0, spring))}
      onPress={() => {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress();
      }}
      style={style}
    >
      <View style={[styles.base, { backgroundColor: base }]}>
        <Animated.View style={[styles.face, { backgroundColor: face }, faceStyle]}>
          {icon ? <Ionicons name={icon} size={20} color={disabled ? colors.textDim : textColor} /> : null}
          <AppText weight="bold" size={18} color={disabled ? colors.textDim : textColor}>
            {title}
          </AppText>
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.md, paddingBottom: 5 },
  face: {
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
