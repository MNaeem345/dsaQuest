import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { GameButton } from '@/components/GameButton';
import { LoadingScreen } from '@/components/LoadingScreen';
import { ProgressBar } from '@/components/ProgressBar';
import { StreakFlame } from '@/components/StreakFlame';
import { currentTopic, playerLevelFromXp } from '@/logic/progression';
import { getStreakStatus, lastNDays, weekdayLetter } from '@/logic/streak';
import { useProgress } from '@/providers/ProgressProvider';
import { colors, radius, withAlpha } from '@/theme/theme';
import { LanguagePicker } from '@/components/LanguagePicker';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { profile, language, topicStates, activeDays, today, loading, error, refresh } = useProgress();
  if (!profile) return <LoadingScreen error={error} onRetry={refresh} />;

  const streak = getStreakStatus(profile.current_streak, profile.last_active_date, today);
  const rank = playerLevelFromXp(profile.xp);
  const current = currentTopic(topicStates);
  const week = lastNDays(today, 7);

  const streakMessage = streak.doneToday
    ? 'You played today. See you tomorrow!'
    : streak.atRisk
      ? 'Finish a level today to keep your streak!'
      : 'Finish a level to start a streak.';

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 120 }]}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={colors.primary} />}
    >
      {/* Header: name + player level + XP */}
      <Animated.View entering={FadeInDown.springify()} style={styles.header}>
        <View style={styles.levelBadge}>
          <AppText weight="bold" size={22} color={colors.bg}>
            {rank.level}
          </AppText>
        </View>
        <View style={{ flex: 1, gap: 6 }}>
          <AppText weight="bold" size={20}>
            Hi, {profile.username ?? 'Player'}!
          </AppText>
          <ProgressBar progress={rank.progress} color={colors.gold} height={12} />
          <AppText size={12} color={colors.textDim}>
            {rank.xpIntoLevel} / {rank.xpNeeded} XP to level {rank.level + 1}
          </AppText>
        </View>
      </Animated.View>

      {/* Streak card */}
      <Animated.View entering={FadeInDown.delay(80).springify()} style={[styles.card, styles.streakCard]}>
        <View style={styles.streakTop}>
          <StreakFlame active={streak.streak > 0} size={52} />
          <View style={{ flex: 1 }}>
            <AppText weight="bold" size={32}>
              {streak.streak} day{streak.streak === 1 ? '' : 's'}
            </AppText>
            <AppText size={14} color={streak.atRisk ? colors.gold : colors.textDim}>
              {streakMessage}
            </AppText>
          </View>
        </View>
        <View style={styles.week}>
          {week.map((day) => {
            const active = activeDays.has(day);
            const isToday = day === today;
            return (
              <View key={day} style={styles.dayCol}>
                <View
                  style={[
                    styles.dayDot,
                    active && { backgroundColor: colors.flame, borderColor: colors.flame },
                    isToday && !active && { borderColor: colors.gold },
                  ]}
                >
                  {active ? <Ionicons name="checkmark" size={16} color={colors.bg} /> : null}
                </View>
                <AppText size={12} weight={isToday ? 'bold' : 'medium'} color={isToday ? colors.text : colors.textDim}>
                  {weekdayLetter(day)}
                </AppText>
              </View>
            );
          })}
        </View>
      </Animated.View>

      
      {/* Language dropdown */}
      <Animated.View entering={FadeInDown.delay(120).springify()}>
        <LanguagePicker />
      </Animated.View>

      {/* Continue card: key={language} replays the animation when you switch */}
      <Animated.View key={language} entering={FadeInDown.springify()}>
        {current ? (
          <View style={[styles.card, { borderColor: current.topic.color, gap: 14 }]}>
            <View style={styles.topicRow}>
              <View style={[styles.topicIcon, { backgroundColor: withAlpha(current.topic.color, 0.2) }]}>
                <Ionicons name={current.topic.icon} size={30} color={current.topic.color} />
              </View>
              <View style={{ flex: 1 }}>
                <AppText size={13} color={colors.textDim}>
                  CURRENT TOPIC
                </AppText>
                <AppText weight="bold" size={22}>
                  {current.topic.title}
                </AppText>
                <AppText size={14} color={colors.textDim}>
                  {current.starsEarned} / {current.starsTotal} stars
                </AppText>
              </View>
            </View>
            <ProgressBar progress={current.starsEarned / current.starsTotal} color={current.topic.color} />
            {current.nextLevelIndex !== null ? (
              <GameButton
                title={`Play level ${current.nextLevelIndex + 1}`}
                icon="play"
                variant="success"
                onPress={() =>
                  router.push({
                    pathname: '/lesson/[topicId]/[level]',
                    params: { topicId: current.topic.id, level: String(current.nextLevelIndex) },
                  })
                }
              />
            ) : null}
          </View>
        ) : (
          <View style={[styles.card, { alignItems: 'center', gap: 8 }]}>
            <Ionicons name="trophy" size={48} color={colors.gold} />
            <AppText weight="bold" size={20} center>
              Every topic mastered!
            </AppText>
            <AppText color={colors.textDim} center>
              New worlds are coming soon.
            </AppText>
          </View>
        )}
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(240).springify()}>
        <GameButton title="Open the map" icon="map" variant="ghost" onPress={() => router.navigate('/map')} />
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, gap: 18 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  levelBadge: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.gold,
    borderBottomWidth: 5,
    borderColor: colors.goldDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: 18,
    borderWidth: 2,
    borderBottomWidth: 6,
    borderColor: colors.border,
  },
  streakCard: { gap: 18, borderColor: colors.flame },
  streakTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCol: { alignItems: 'center', gap: 6 },
  dayDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topicRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  topicIcon: { width: 60, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
