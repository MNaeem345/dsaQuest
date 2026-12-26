import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors, mono, radius } from '@/theme/theme';
import { AppText } from '../AppText';

export type ChallengeProps<C> = {
  challenge: C;
  /** Called when the player presses Check. */
  onResult: (correct: boolean) => void;
  /** True while the feedback panel is open. */
  locked: boolean;
};

export function Prompt({ text }: { text: string }) {
  return (
    <Animated.View entering={FadeInDown.springify()}>
      <AppText weight="bold" size={22}>
        {text}
      </AppText>
    </Animated.View>
  );
}

export function CodeBlock({ code }: { code: string }) {
  return (
    <Animated.View entering={FadeInDown.delay(80).springify()} style={styles.code}>
      <AppText style={styles.codeText}>{code}</AppText>
    </Animated.View>
  );
}

export function OptionTile({
  label,
  selected,
  onPress,
  index,
  monospace,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  index: number;
  monospace?: boolean;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(120 + index * 60).springify()}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        style={[styles.option, selected && styles.optionSelected]}
      >
        <AppText weight="semibold" size={17} style={monospace ? styles.monoText : undefined}>
          {label}
        </AppText>
      </Pressable>
    </Animated.View>
  );
}

export const Spacer = () => <View style={{ flex: 1, minHeight: 16 }} />;

export const styles = StyleSheet.create({
  code: {
    backgroundColor: '#120A26',
    borderRadius: radius.md,
    padding: 16,
    borderWidth: 2,
    borderColor: colors.border,
  },
  codeText: { fontFamily: mono, fontSize: 15, lineHeight: 22, color: '#E6E0FF' },
  monoText: { fontFamily: mono, fontSize: 15 },
  option: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: colors.border,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: '#3A2A7A',
  },
});
