import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getLanguage, LANGUAGES, type Language, type LanguageId } from '@/content/languages';
import { messageOf } from '@/lib/types';
import { useProgress, type LanguageSummary } from '@/providers/ProgressProvider';
import { colors, radius, withAlpha } from '@/theme/theme';
import { AppText } from './AppText';
import { ProgressBar } from './ProgressBar';

export function describeProgress(s: LanguageSummary): string {
  if (!s.started) return 'Not started yet';
  if (!s.currentTopicTitle) return 'Every topic mastered!';
  return `${s.currentTopicTitle} · Level ${(s.nextLevelIndex ?? 0) + 1} · ${s.starsEarned} ★`;
}

export function LanguageBadge({ language, size = 44 }: { language: Language; size?: number }) {
  return (
    <View
      style={[
        styles.badge,
        { width: size, height: size, borderRadius: size * 0.3, backgroundColor: language.color },
      ]}
    >
      <AppText weight="bold" size={language.badge.length > 2 ? size * 0.3 : size * 0.4} color={colors.bg}>
        {language.badge}
      </AppText>
    </View>
  );
}

/** Dropdown that switches language and shows where you left off in each one. */
export function LanguagePicker() {
  const insets = useSafeAreaInsets();
  const { language, summaries, setLanguage } = useProgress();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const current = getLanguage(language);

  const choose = async (id: LanguageId) => {
    void Haptics.selectionAsync();
    setOpen(false);
    setError(null);
    try {
      await setLanguage(id);
    } catch (e) {
      setError(messageOf(e));
    }
  };

  return (
    <View style={{ gap: 6 }}>
      <Pressable
        onPress={() => setOpen(true)}
        style={[styles.trigger, { borderColor: current.color }]}
        accessibilityRole="button"
        accessibilityLabel={`Practicing in ${current.label}. Change language`}
      >
        <LanguageBadge language={current} />
        <View style={{ flex: 1 }}>
          <AppText size={12} color={colors.textDim}>
            PRACTICING IN
          </AppText>
          <AppText weight="bold" size={18}>
            {current.label}
          </AppText>
          <AppText size={13} color={colors.textDim} numberOfLines={1}>
            {describeProgress(summaries[language])}
          </AppText>
        </View>
        <Ionicons name="chevron-down" size={22} color={colors.textDim} />
      </Pressable>
      {error ? (
        <AppText size={13} color={colors.danger}>
          Couldn’t switch language: {error}
        </AppText>
      ) : null}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Animated.View
            entering={SlideInDown.springify().damping(18)}
            style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}
          >
            {/* Absorbs taps so tapping the sheet doesn't close it. */}
            <Pressable style={{ gap: 10 }}>
              <AppText weight="bold" size={22}>
                Choose a language
              </AppText>
              <AppText size={14} color={colors.textDim}>
                Each language keeps its own progress. Your streak and XP count for all of them.
              </AppText>

              {LANGUAGES.map((l, i) => {
                const s = summaries[l.id];
                const selected = l.id === language;
                return (
                  <Animated.View key={l.id} entering={FadeInDown.delay(60 + i * 50).springify()}>
                    <Pressable
                      onPress={() => void choose(l.id)}
                      style={[
                        styles.row,
                        selected && { borderColor: l.color, backgroundColor: withAlpha(l.color, 0.12) },
                      ]}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                    >
                      <LanguageBadge language={l} size={40} />
                      <View style={{ flex: 1, gap: 4 }}>
                        <AppText weight="bold" size={17}>
                          {l.label}
                        </AppText>
                        <AppText size={13} color={colors.textDim} numberOfLines={1}>
                          {describeProgress(s)}
                        </AppText>
                        <ProgressBar
                          progress={s.starsTotal ? s.starsEarned / s.starsTotal : 0}
                          color={l.color}
                          height={8}
                        />
                      </View>
                      {selected ? <Ionicons name="checkmark-circle" size={26} color={l.color} /> : null}
                    </Pressable>
                  </Animated.View>
                );
              })}
            </Pressable>
          </Animated.View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderBottomWidth: 6,
  },
  badge: { alignItems: 'center', justifyContent: 'center' },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet: {
    backgroundColor: colors.bgElevated,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderTopWidth: 2,
    borderColor: colors.border,
    padding: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.border,
  },
});