import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { GameButton } from '@/components/GameButton';
import { LoadingScreen } from '@/components/LoadingScreen';
import type { IconName } from '@/content/types';
import { supabase } from '@/lib/supabase';
import { messageOf } from '@/lib/types';
import { playerLevelFromXp } from '@/logic/progression';
import { getStreakStatus } from '@/logic/streak';
import { useAuth } from '@/providers/AuthProvider';
import { useProgress } from '@/providers/ProgressProvider';
import { colors, fonts, radius } from '@/theme/theme';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { session } = useAuth();
  const { profile, topicStates, today, error, refresh, updateUsername } = useProgress();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [saveError, setSaveError] = useState<string | null>(null);

  if (!profile) return <LoadingScreen error={error} onRetry={refresh} />;

  const isGuest = session?.user.is_anonymous ?? false;
  const rank = playerLevelFromXp(profile.xp);
  const streak = getStreakStatus(profile.current_streak, profile.last_active_date, today);
  const mastered = topicStates.filter((t) => t.mastered).length;
  const stars = topicStates.reduce((sum, t) => sum + t.starsEarned, 0);

  const saveName = async () => {
    setSaveError(null);
    try {
      await updateUsername(name);
      setEditing(false);
    } catch (e) {
      setSaveError(messageOf(e));
    }
  };

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 120 }]}
    >
      <Animated.View entering={FadeInDown.springify()} style={styles.hero}>
        <View style={styles.avatar}>
          <AppText weight="bold" size={40} color={colors.bg}>
            {(profile.username ?? 'P').slice(0, 1).toUpperCase()}
          </AppText>
        </View>
        {editing ? (
          <View style={{ width: '100%', gap: 10 }}>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              maxLength={24}
              autoFocus
              placeholder="Player name"
              placeholderTextColor={colors.textDim}
            />
            {saveError ? (
              <AppText size={13} color={colors.danger} center>
                {saveError}
              </AppText>
            ) : null}
            <GameButton title="Save" variant="success" onPress={saveName} disabled={name.trim().length < 2} />
          </View>
        ) : (
          <>
            <AppText weight="bold" size={26}>
              {profile.username ?? 'Player'}
            </AppText>
            <AppText color={colors.textDim}>Level {rank.level} coder</AppText>
            <GameButton
              title="Edit name"
              variant="ghost"
              icon="pencil"
              onPress={() => {
                setName(profile.username ?? '');
                setEditing(true);
              }}
            />
          </>
        )}
      </Animated.View>

      <View style={styles.grid}>
        <Stat index={0} icon="flash" color={colors.gold} label="Total XP" value={profile.xp} />
        <Stat index={1} icon="flame" color={colors.flame} label="Current streak" value={streak.streak} />
        <Stat index={2} icon="ribbon" color={colors.primary} label="Best streak" value={profile.longest_streak} />
        <Stat index={3} icon="trophy" color={colors.success} label="Topics mastered" value={mastered} />
        <Stat index={4} icon="star" color={colors.gold} label="Stars earned" value={stars} />
        <Stat index={5} icon="trending-up" color={colors.danger} label="Player level" value={rank.level} />
      </View>

      {isGuest ? (
        <AppText size={14} color={colors.gold} center>
          You’re playing as a guest. Signing out will lose this progress.
        </AppText>
      ) : null}

      <GameButton title="Sign out" variant="danger" icon="log-out" onPress={() => void supabase.auth.signOut()} />
    </ScrollView>
  );
}

function Stat({
  icon,
  color,
  label,
  value,
  index,
}: {
  icon: IconName;
  color: string;
  label: string;
  value: number;
  index: number;
}) {
  return (
    <Animated.View entering={FadeInDown.delay(100 + index * 60).springify()} style={styles.stat}>
      <Ionicons name={icon} size={26} color={color} />
      <AppText weight="bold" size={24}>
        {value}
      </AppText>
      <AppText size={13} color={colors.textDim}>
        {label}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, gap: 20 },
  hero: { alignItems: 'center', gap: 8 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 32,
    backgroundColor: colors.primary,
    borderBottomWidth: 7,
    borderColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
    textAlign: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  stat: {
    width: '47%',
    flexGrow: 1,
    padding: 16,
    gap: 4,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderColor: colors.border,
  },
});
