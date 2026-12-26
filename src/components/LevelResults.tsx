import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';
import type { IconName } from '@/content/types';
import type { CompleteLevelResult } from '@/lib/types';
import { MASTERY_STARS } from '@/logic/progression';
import { colors, radius } from '@/theme/theme';
import { AppText } from './AppText';
import { GameButton } from './GameButton';
import { StreakFlame } from './StreakFlame';

type Props = {
  stars: number;
  mistakes: number;
  result: CompleteLevelResult | null;
  saving: boolean;
  error: string | null;
  nextTopicTitle?: string;
  onRetrySave: () => void;
  onReplay: () => void;
  onDone: () => void;
};

export function LevelResults({
  stars,
  mistakes,
  result,
  saving,
  error,
  nextTopicTitle,
  onRetrySave,
  onReplay,
  onDone,
}: Props) {
  return (
    <View style={styles.container}>
      <Animated.View entering={ZoomIn.springify()}>
        <AppText weight="bold" size={34} center>
          Level complete!
        </AppText>
      </Animated.View>

      <View style={styles.stars}>
        {[0, 1, 2].map((i) => (
          <Animated.View
            key={i}
            entering={ZoomIn.delay(300 + i * 250).springify().damping(8)}
            style={i === 1 ? { marginTop: -24 } : undefined}
          >
            <Ionicons
              name={i < stars ? 'star' : 'star-outline'}
              size={i === 1 ? 84 : 64}
              color={i < stars ? colors.gold : colors.locked}
            />
          </Animated.View>
        ))}
      </View>

      <AppText color={colors.textDim} center>
        {mistakes === 0 ? 'Flawless run!' : `${mistakes} mistake${mistakes === 1 ? '' : 's'}`}
      </AppText>

      {saving ? (
        <ActivityIndicator color={colors.primary} />
      ) : error ? (
        <View style={{ gap: 12, alignItems: 'center' }}>
          <AppText color={colors.danger} center>
            Couldn’t save your progress: {error}
          </AppText>
          <GameButton title="Retry save" icon="cloud-upload" onPress={onRetrySave} />
        </View>
      ) : result ? (
        <Animated.View entering={FadeInUp.delay(1100).springify()} style={{ gap: 10, width: '100%' }}>
          <Pill icon="flash" color={colors.gold} text={`+${result.xp_gained} XP`} />
          <View style={styles.pill}>
            <StreakFlame active size={24} />
            <AppText weight="semibold">
              {result.current_streak}-day streak{result.first_today ? '. Extended!' : ''}
            </AppText>
          </View>
          {result.newly_mastered ? (
            <Animated.View entering={ZoomIn.delay(1500).springify()} style={styles.mastery}>
              <Ionicons name="trophy" size={28} color={colors.bg} />
              <AppText weight="bold" color={colors.bg} style={{ flex: 1 }}>
                Topic mastered!{nextTopicTitle ? ` ${nextTopicTitle} is unlocked.` : ''}
              </AppText>
            </Animated.View>
          ) : !result.topic_mastered && stars < MASTERY_STARS ? (
            <AppText size={14} color={colors.textDim} center>
              Get {MASTERY_STARS}+ stars on every level to master this topic.
            </AppText>
          ) : null}
        </Animated.View>
      ) : null}

      <View style={{ flex: 1 }} />
      <View style={{ gap: 12, width: '100%' }}>
        <GameButton title="Continue" variant="success" onPress={onDone} disabled={saving} />
        {stars < 3 ? <GameButton title="Replay for more stars" variant="ghost" icon="refresh" onPress={onReplay} /> : null}
      </View>
    </View>
  );
}

function Pill({ icon, color, text }: { icon: IconName; color: string; text: string }) {
  return (
    <View style={styles.pill}>
      <Ionicons name={icon} size={24} color={color} />
      <AppText weight="semibold">{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', gap: 18, paddingTop: 40 },
  stars: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 12 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.border,
  },
  mastery: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: radius.md,
    backgroundColor: colors.gold,
  },
});
