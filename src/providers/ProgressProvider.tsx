import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { TOPICS } from '@/content/curriculum';
import { DEFAULT_LANGUAGE, isLanguageId, LANGUAGES, type LanguageId } from '@/content/languages';
import { computeTopicStates, currentTopic, groupStars, type TopicState } from '@/logic/progression';
import { addDays, deviceTimeZone, localDateString } from '@/logic/streak';
import { supabase } from '@/lib/supabase';
import {
  messageOf,
  type ActivityDayRow,
  type CompleteLevelResult,
  type LevelProgressRow,
  type Profile,
} from '@/lib/types';
import { useAuth } from './AuthProvider';

/** Where the player is up to in one language (shown in the language dropdown). */
export type LanguageSummary = {
  language: LanguageId;
  started: boolean;
  starsEarned: number;
  starsTotal: number;
  topicsMastered: number;
  currentTopicTitle: string | null;
  nextLevelIndex: number | null;
};

type ProgressContextValue = {
  profile: Profile | null;
  /** The language picked in the dropdown. */
  language: LanguageId;
  setLanguage: (language: LanguageId) => Promise<void>;
  /** Topic states for the picked language. */
  topicStates: TopicState[];
  statesByLanguage: Record<LanguageId, TopicState[]>;
  summaries: Record<LanguageId, LanguageSummary>;
  activeDays: Set<string>;
  today: string;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  completeLevel: (
    topicId: string,
    levelIndex: number,
    stars: number,
    language: LanguageId,
  ) => Promise<CompleteLevelResult>;
  updateUsername: (username: string) => Promise<void>;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;

  const [profile, setProfile] = useState<Profile | null>(null);
  const [rows, setRows] = useState<LevelProgressRow[]>([]);
  const [activeDays, setActiveDays] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const tz = deviceTimeZone();
      const weekAgo = addDays(localDateString(new Date(), tz), -6);

      const [p, lp, ad] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', userId).single(),
        supabase
          .from('level_progress')
          .select('language, topic_id, level_index, best_stars, attempts')
          .eq('user_id', userId),
        supabase.from('activity_days').select('day, xp_earned').eq('user_id', userId).gte('day', weekAgo),
      ]);
      if (p.error) throw p.error;
      if (lp.error) throw lp.error;
      if (ad.error) throw ad.error;

      let next = p.data as Profile;
      if (next.timezone !== tz) {
        const { error: tzError } = await supabase.from('profiles').update({ timezone: tz }).eq('id', userId);
        if (!tzError) next = { ...next, timezone: tz };
      }

      setProfile(next);
      setRows((lp.data ?? []) as LevelProgressRow[]);
      setActiveDays(new Set(((ad.data ?? []) as ActivityDayRow[]).map((d) => d.day)));
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      void refresh();
    } else {
      setProfile(null);
      setRows([]);
      setActiveDays(new Set());
    }
  }, [userId, refresh]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  const language: LanguageId =
    profile && isLanguageId(profile.preferred_language) ? profile.preferred_language : DEFAULT_LANGUAGE;

  // Each language keeps its own stars, mastery and unlocks.
  const statesByLanguage = useMemo(() => {
    const out = {} as Record<LanguageId, TopicState[]>;
    for (const l of LANGUAGES) {
      out[l.id] = computeTopicStates(TOPICS, groupStars(rows.filter((r) => r.language === l.id)));
    }
    return out;
  }, [rows]);

  const summaries = useMemo(() => {
    const out = {} as Record<LanguageId, LanguageSummary>;
    for (const l of LANGUAGES) {
      const states = statesByLanguage[l.id];
      const current = currentTopic(states);
      const starsEarned = states.reduce((sum, s) => sum + s.starsEarned, 0);
      out[l.id] = {
        language: l.id,
        started: starsEarned > 0,
        starsEarned,
        starsTotal: states.reduce((sum, s) => sum + s.starsTotal, 0),
        topicsMastered: states.filter((s) => s.mastered).length,
        currentTopicTitle: current?.topic.title ?? null,
        nextLevelIndex: current?.nextLevelIndex ?? null,
      };
    }
    return out;
  }, [statesByLanguage]);

  const setLanguage = useCallback(
    async (next: LanguageId) => {
      if (!userId || !profile || profile.preferred_language === next) return;
      const previous = profile.preferred_language;
      setProfile({ ...profile, preferred_language: next }); // switch instantly
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ preferred_language: next })
        .eq('id', userId);
      if (updateError) {
        setProfile((p) => (p ? { ...p, preferred_language: previous } : p));
        throw updateError;
      }
    },
    [userId, profile],
  );

  const completeLevel = useCallback(
    async (topicId: string, levelIndex: number, stars: number, lang: LanguageId) => {
      const { data, error: rpcError } = await supabase.rpc('complete_level', {
        p_topic_id: topicId,
        p_level_index: levelIndex,
        p_stars: stars,
        p_language: lang,
      });
      if (rpcError) throw rpcError;
      await refresh();
      return data as CompleteLevelResult;
    },
    [refresh],
  );

  const updateUsername = useCallback(
    async (username: string) => {
      if (!userId) return;
      const { error: updateError } = await supabase.from('profiles').update({ username: username.trim() }).eq('id', userId);
      if (updateError) throw updateError;
      await refresh();
    },
    [userId, refresh],
  );

  const today = localDateString(new Date(), profile?.timezone);

  const value: ProgressContextValue = {
    profile,
    language,
    setLanguage,
    topicStates: statesByLanguage[language],
    statesByLanguage,
    summaries,
    activeDays,
    today,
    loading,
    error,
    refresh,
    completeLevel,
    updateUsername,
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside <ProgressProvider>');
  return ctx;
}