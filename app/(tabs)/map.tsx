import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { LoadingScreen } from '@/components/LoadingScreen';
import { currentTopic, isLevelUnlocked, type TopicState } from '@/logic/progression';
import { useProgress } from '@/providers/ProgressProvider';
import { colors, radius, withAlpha } from '@/theme/theme';
import { LanguagePicker } from '@/components/LanguagePicker';

// Nodes zig-zag down the screen like a game world map.
const OFFSETS = [0, 70, 0, -70];

export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const { profile, language, topicStates, error, refresh } = useProgress();
  const [openId, setOpenId] = useState<string | null>(null);

  if (!profile) return <LoadingScreen error={error} onRetry={refresh} />;

  const selectedId = openId ?? currentTopic(topicStates)?.topic.id ?? null;

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 120 }]}
    >
      <AppText weight="bold" size={30}>
        World map
      </AppText>
      <AppText color={colors.textDim}>Master a topic to unlock the next one.</AppText>

      <View style={{ marginTop: 16 }}>
        <LanguagePicker />
      </View>

      {/* key={language} redraws the map with this language's progress */}
      <View key={language} style={{ marginTop: 24 }}>
        {topicStates.map((state, i) => (
          <Animated.View
            key={state.topic.id}
            entering={FadeInDown.delay(i * 70).springify()}
            layout={LinearTransition.springify()}
            style={{ alignItems: 'center' }}
          >
            {i > 0 ? <View style={[styles.connector, state.unlocked && { backgroundColor: state.topic.color }]} /> : null}
            <TopicNode
              state={state}
              offset={OFFSETS[i % OFFSETS.length]}
              open={selectedId === state.topic.id}
              onPress={() => {
                void Haptics.selectionAsync();
                setOpenId(selectedId === state.topic.id ? '' : state.topic.id);
              }}
            />
          </Animated.View>
        ))}
      </View>
    </ScrollView>
  );
}

function TopicNode({
  state,
  offset,
  open,
  onPress,
}: {
  state: TopicState;
  offset: number;
  open: boolean;
  onPress: () => void;
}) {
  const { topic, unlocked, mastered } = state;
  const color = unlocked ? topic.color : colors.locked;

  return (
    <View style={{ alignItems: 'center', width: '100%' }}>
      <Pressable onPress={onPress} style={{ transform: [{ translateX: offset }], alignItems: 'center', gap: 6 }}>
        <View style={[styles.node, { backgroundColor: color, borderColor: unlocked ? withAlpha(topic.color, 0.6) : colors.lockedDark }]}>
          <Ionicons name={unlocked ? topic.icon : 'lock-closed'} size={34} color={unlocked ? colors.bg : colors.textDim} />
          {mastered ? (
            <View style={styles.crown}>
              <Ionicons name="trophy" size={16} color={colors.bg} />
            </View>
          ) : null}
        </View>
        <AppText weight="bold" size={16} color={unlocked ? colors.text : colors.textDim}>
          {topic.title}
        </AppText>
        <AppText size={12} color={colors.textDim}>
          {topic.comingSoon ? 'Coming soon' : `${state.starsEarned} / ${state.starsTotal} ★`}
        </AppText>
      </Pressable>

      {open ? (
        <Animated.View entering={FadeIn.springify()} style={styles.panel}>
          <AppText weight="semibold" color={colors.textDim} center>
            {topic.comingSoon
              ? 'This world is still being built.'
              : !unlocked
                ? 'Master the previous topic to unlock this one.'
                : topic.tagline}
          </AppText>
          {!topic.comingSoon ? (
            <View style={styles.levels}>
              {topic.levels.map((level, i) => {
                const levelOpen = isLevelUnlocked(state, i);
                const stars = state.levelStars[i];
                return (
                  <Pressable
                    key={level.title}
                    disabled={!levelOpen}
                    onPress={() =>
                      router.push({
                        pathname: '/lesson/[topicId]/[level]',
                        params: { topicId: topic.id, level: String(i) },
                      })
                    }
                    style={[
                      styles.levelButton,
                      levelOpen && { backgroundColor: withAlpha(topic.color, 0.18), borderColor: topic.color },
                    ]}
                  >
                    {levelOpen ? (
                      <AppText weight="bold" size={22}>
                        {i + 1}
                      </AppText>
                    ) : (
                      <Ionicons name="lock-closed" size={20} color={colors.textDim} />
                    )}
                    <View style={{ flexDirection: 'row' }}>
                      {[0, 1, 2].map((s) => (
                        <Ionicons key={s} name="star" size={12} color={s < stars ? colors.gold : colors.lockedDark} />
                      ))}
                    </View>
                    <AppText size={11} color={colors.textDim} numberOfLines={1}>
                      {level.title}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20 },
  connector: { width: 8, height: 36, borderRadius: 4, backgroundColor: colors.lockedDark, marginVertical: 4 },
  node: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 8,
  },
  crown: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  panel: {
    width: '100%',
    marginTop: 14,
    padding: 14,
    gap: 12,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.border,
  },
  levels: { flexDirection: 'row', gap: 10 },
  levelButton: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: radius.md,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: colors.border,
    backgroundColor: colors.bgElevated,
  },
});
