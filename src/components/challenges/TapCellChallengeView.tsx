import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import type { TapCellChallenge } from '@/content/types';
import { colors, mono, radius } from '@/theme/theme';
import { AppText } from '../AppText';
import { GameButton } from '../GameButton';
import { Prompt, Spacer, type ChallengeProps } from './shared';

export function TapCellChallengeView({ challenge, onResult, locked }: ChallengeProps<TapCellChallenge>) {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <View style={{ flex: 1, gap: 20 }}>
      <Prompt text={challenge.prompt} />
      <View style={styles.row}>
        {challenge.cells.map((value, i) => (
          <Animated.View key={i} entering={ZoomIn.delay(100 + i * 50).springify()} style={styles.cellWrap}>
            <Pressable
              onPress={() => {
                if (locked) return;
                void Haptics.selectionAsync();
                setSelected(i);
              }}
              accessibilityRole="button"
              accessibilityLabel={`Box ${i}, value ${value}`}
              style={[styles.cell, selected === i && styles.cellSelected]}
            >
              <AppText weight="bold" size={String(value).length > 3 ? 13 : 18}>
                {value}
              </AppText>
            </Pressable>
            {challenge.showIndices ? (
              <AppText size={12} color={colors.textDim} style={{ fontFamily: mono }}>
                {i}
              </AppText>
            ) : null}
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
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  cellWrap: { alignItems: 'center', gap: 4 },
  cell: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellSelected: { borderColor: colors.gold, backgroundColor: '#4A3A1A', transform: [{ translateY: -4 }] },
});
