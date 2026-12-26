import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { ChallengeRenderer } from '@/components/challenges/ChallengeRenderer';
import { GameButton } from '@/components/GameButton';
import { LevelResults } from '@/components/LevelResults';
import { ProgressBar } from '@/components/ProgressBar';
import { getTopic, TOPICS } from '@/content/curriculum';
import { messageOf, type CompleteLevelResult } from '@/lib/types';
import { isLevelUnlocked, starsForMistakes } from '@/logic/progression';
import { useProgress } from '@/providers/ProgressProvider';
import { colors, radius } from '@/theme/theme';
import { getLanguage } from '@/content/languages';
import { localizeChallenge } from '@/content/localize';

type Feedback = 'correct' | 'wrong' | null;

export default function LessonScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ topicId: string; level: string }>();
  const topicId = String(params.topicId);
  const levelIndex = Number(params.level);
  const { statesByLanguage, language: pickedLanguage, completeLevel } = useProgress();
  // Lock in the language when the lesson opens.
  const [language] = useState(pickedLanguage);

  const [index, setIndex] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [finalStars, setFinalStars] = useState<number | null>(null);
  const [result, setResult] = useState<CompleteLevelResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const topic = getTopic(topicId);
  const level = topic?.levels[levelIndex];
  const state = statesByLanguage[language].find((t) => t.topic.id === topicId);
  const padding: ViewStyle = { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 };

  if (!topic || !level) {
    return <Message title="Level not found" padding={padding} />;
  }
  if (finalStars === null && (!state || !isLevelUnlocked(state, levelIndex))) {
    return <Message title="This level is locked" body="Finish the earlier levels first." padding={padding} />;
  }

  const challenge = localizeChallenge(level.challenges[index], language);
  const total = level.challenges.length;
  const progress = (index + (feedback === 'correct' ? 1 : 0)) / total;
  const topicPosition = TOPICS.findIndex((t) => t.id === topicId);
  const nextTopic = TOPICS[topicPosition + 1];

  const save = async (stars: number) => {
    setSaving(true);
    setSaveError(null);
    try {
      setResult(await completeLevel(topicId, levelIndex, stars, language));
    } catch (e) {
      setSaveError(messageOf(e));
    } finally {
      setSaving(false);
    }
  };

  const handleResult = (correct: boolean) => {
    void Haptics.notificationAsync(
      correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
    );
    if (!correct) setMistakes((m) => m + 1);
    setFeedback(correct ? 'correct' : 'wrong');
  };

  const handleContinue = () => {
    if (feedback === 'wrong') {
      setFeedback(null);
      setAttempt((a) => a + 1); // remount the challenge for a fresh try
      return;
    }
    if (index + 1 < total) {
      setIndex((i) => i + 1);
      setAttempt(0);
      setFeedback(null);
      return;
    }
    const stars = starsForMistakes(mistakes);
    setFeedback(null);
    setFinalStars(stars);
    void save(stars);
  };

  const replay = () => {
    setIndex(0);
    setAttempt(0);
    setMistakes(0);
    setFeedback(null);
    setFinalStars(null);
    setResult(null);
    setSaveError(null);
  };

  if (finalStars !== null) {
    return (
      <View style={[styles.screen, padding]}>
        <LevelResults
          stars={finalStars}
          mistakes={mistakes}
          result={result}
          saving={saving}
          error={saveError}
          nextTopicTitle={nextTopic && !nextTopic.comingSoon ? nextTopic.title : undefined}
          onRetrySave={() => void save(finalStars)}
          onReplay={replay}
          onDone={() => router.back()}
        />
      </View>
    );
  }

  return (
    <View style={[styles.screen, padding]}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Quit level">
          <Ionicons name="close" size={30} color={colors.textDim} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <ProgressBar progress={progress} color={topic.color} />
        </View>
        <View style={styles.hearts}>
          <Ionicons name="close-circle" size={20} color={colors.danger} />
          <AppText weight="bold">{mistakes}</AppText>
        </View>
      </View>

      <AppText size={13} color={colors.textDim} style={{ marginTop: 12 }}>
      {getLanguage(language).label.toUpperCase()} · {topic.title.toUpperCase()} · LEVEL {levelIndex + 1}: {level.title}
      </AppText>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1, paddingTop: 12 }}>
        <ChallengeRenderer
          key={`${challenge.id}-${attempt}`}
          challenge={challenge}
          onResult={handleResult}
          locked={feedback !== null}
        />
      </ScrollView>

      {feedback ? (
        <Animated.View
          entering={SlideInDown.springify().damping(18)}
          exiting={SlideOutDown}
          style={[
            styles.feedback,
            { paddingBottom: insets.bottom + 16 },
            feedback === 'correct' ? styles.feedbackGood : styles.feedbackBad,
          ]}
        >
          <View style={styles.feedbackTitle}>
            <Ionicons
              name={feedback === 'correct' ? 'checkmark-circle' : 'close-circle'}
              size={30}
              color={feedback === 'correct' ? colors.success : colors.danger}
            />
            <AppText weight="bold" size={22} color={feedback === 'correct' ? colors.success : colors.danger}>
              {feedback === 'correct' ? 'Nice!' : 'Not quite'}
            </AppText>
          </View>
          <AppText>
            {feedback === 'correct' ? challenge.explain : challenge.hint ?? 'Look again. You’ve got this.'}
          </AppText>
          <GameButton
            title={feedback === 'correct' ? 'Continue' : 'Try again'}
            variant={feedback === 'correct' ? 'success' : 'danger'}
            onPress={handleContinue}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}

function Message({ title, body, padding }: { title: string; body?: string; padding: ViewStyle }) {
  return (
    <View style={[styles.screen, padding, { alignItems: 'center', justifyContent: 'center', gap: 16 }]}>
      <Ionicons name="lock-closed" size={48} color={colors.locked} />
      <AppText weight="bold" size={22} center>
        {title}
      </AppText>
      {body ? (
        <AppText color={colors.textDim} center>
          {body}
        </AppText>
      ) : null}
      <GameButton title="Back to map" onPress={() => router.back()} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  hearts: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  feedback: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 20,
    gap: 12,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderTopWidth: 3,
  },
  feedbackGood: { backgroundColor: '#123D33', borderColor: colors.success },
  feedbackBad: { backgroundColor: '#45182A', borderColor: colors.danger },
  feedbackTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
