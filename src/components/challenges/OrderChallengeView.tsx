import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { smoothLayout } from '@/theme/motion';
import type { OrderChallenge } from '@/content/types';
import { colors, mono, radius } from '@/theme/theme';
import { shuffleUnsorted } from '@/utils/shuffle';
import { AppText } from '../AppText';
import { GameButton } from '../GameButton';
import { Prompt, Spacer, type ChallengeProps } from './shared';

type Line = { id: number; text: string };

/** Tap lines from the pool to build the answer; tap an answer line to send it back. */
export function OrderChallengeView({ challenge, onResult, locked }: ChallengeProps<OrderChallenge>) {
  const lines = useMemo<Line[]>(() => challenge.lines.map((text, id) => ({ id, text })), [challenge]);
  const scrambled = useMemo(
    () => shuffleUnsorted(lines, (a, b) => a.every((line, i) => line.text === b[i].text)),
    [lines],
  );
  const [placed, setPlaced] = useState<number[]>([]);

  const pool = scrambled.filter((l) => !placed.includes(l.id));
  const answer = placed.map((id) => lines[id]);

  const toggle = (id: number) => {
    if (locked) return;
    void Haptics.selectionAsync();
    setPlaced((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };

  // Compare text, so two identical lines (like two "}") count either way round.
  const check = () => onResult(answer.every((line, i) => line.text === challenge.lines[i]));

  return (
    <View style={{ flex: 1, gap: 16 }}>
      <Prompt text={challenge.prompt} />

      <View style={styles.answerBox}>
        {answer.length === 0 ? (
          <AppText color={colors.textDim} center>
            Tap the lines below in order
          </AppText>
        ) : (
          answer.map((line, i) => (
            <Animated.View key={line.id} entering={FadeIn} layout={smoothLayout()}>
              <Pressable onPress={() => toggle(line.id)} style={[styles.line, styles.placedLine]}>
                <AppText size={12} color={colors.textDim} style={styles.lineNo}>
                  {i + 1}
                </AppText>
                <AppText style={styles.code}>{line.text}</AppText>
              </Pressable>
            </Animated.View>
          ))
        )}
      </View>

      <View style={{ gap: 8 }}>
        {pool.map((line) => (
          <Animated.View key={line.id} entering={FadeIn} layout={smoothLayout()}>
            <Pressable onPress={() => toggle(line.id)} style={styles.line}>
              <AppText style={styles.code}>{line.text}</AppText>
            </Pressable>
          </Animated.View>
        ))}
      </View>

      <Spacer />
      <GameButton title="Check" disabled={pool.length > 0 || locked} onPress={check} />
    </View>
  );
}

const styles = StyleSheet.create({
  answerBox: {
    minHeight: 80,
    padding: 10,
    gap: 6,
    borderRadius: radius.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: '#120A26',
    justifyContent: 'center',
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radius.sm,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderBottomWidth: 4,
    borderColor: colors.border,
  },
  placedLine: { borderColor: colors.primary },
  lineNo: { width: 16, fontFamily: mono },
  code: { fontFamily: mono, fontSize: 14, flexShrink: 1 },
});
