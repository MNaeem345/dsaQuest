import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import type { FillChallenge } from '@/content/types';
import { colors, mono, radius } from '@/theme/theme';
import { shuffle } from '@/utils/shuffle';
import { AppText } from '../AppText';
import { GameButton } from '../GameButton';
import { Prompt, Spacer, styles as shared, type ChallengeProps } from './shared';

export function FillChallengeView({ challenge, onResult, locked }: ChallengeProps<FillChallenge>) {
  const [selected, setSelected] = useState<string | null>(null);
  const options = useMemo(() => shuffle(challenge.options), [challenge]);
  const [before, after = ''] = challenge.code.split('___');

  return (
    <View style={{ flex: 1, gap: 16 }}>
      <Prompt text={challenge.prompt} />

      <Animated.View entering={FadeInDown.delay(80).springify()} style={shared.code}>
        <AppText style={shared.codeText}>
          {before}
          <AppText style={[shared.codeText, styles.blank, selected ? styles.blankFilled : null]}>
            {selected ?? '  ?  '}
          </AppText>
          {after}
        </AppText>
      </Animated.View>

      <View style={styles.chips}>
        {options.map((option, i) => (
          <Animated.View key={option} entering={FadeInDown.delay(140 + i * 60).springify()}>
            <Pressable
              onPress={() => !locked && setSelected(option)}
              style={[styles.chip, selected === option && styles.chipSelected]}
            >
              <AppText style={{ fontFamily: mono, fontSize: 16 }}>{option}</AppText>
            </Pressable>
          </Animated.View>
        ))}
      </View>

      <Spacer />
      <GameButton
        title="Check"
        disabled={selected === null || locked}
        onPress={() => onResult(selected === challenge.answer)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  blank: { backgroundColor: colors.border, color: colors.gold },
  blankFilled: { backgroundColor: colors.primaryDark, color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  chip: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: colors.border,
  },
  chipSelected: { borderColor: colors.primary, backgroundColor: '#3A2A7A' },
});
