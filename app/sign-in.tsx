import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { GameButton } from '@/components/GameButton';
import { supabase } from '@/lib/supabase';
import { messageOf } from '@/lib/types';
import { colors, fonts, mono, radius } from '@/theme/theme';

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const bob = useSharedValue(0);
  useEffect(() => {
    bob.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [bob]);
  const mascotStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -12 * bob.value }, { rotate: `${(bob.value - 0.5) * 10}deg` }],
  }));

  const submit = async () => {
    setBusy(true);
    setMessage(null);
    try {
      if (mode === 'signUp') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { username: username.trim() || undefined } },
        });
        if (error) throw error;
        if (!data.session) setMessage('Check your email to confirm your account, then sign in.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
      }
    } catch (e) {
      setMessage(messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  const playAsGuest = async () => {
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.signInAnonymously();
    if (error) setMessage(messageOf(error));
    setBusy(false);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View style={[styles.mascot, mascotStyle]}>
          <AppText weight="bold" size={44} color={colors.bg} style={{ fontFamily: mono }}>
            {'{ }'}
          </AppText>
        </Animated.View>

        <Animated.View entering={FadeInDown.springify()}>
          <AppText weight="bold" size={40} center>
            DSA Quest
          </AppText>
          <AppText color={colors.textDim} center>
            Level up your data structures & algorithms
          </AppText>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(120).springify()} style={styles.form}>
          {mode === 'signUp' ? (
            <TextInput
              style={styles.input}
              placeholder="Player name"
              placeholderTextColor={colors.textDim}
              value={username}
              onChangeText={setUsername}
              maxLength={24}
              autoCapitalize="none"
            />
          ) : null}
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor={colors.textDim}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor={colors.textDim}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'}
          />

          {message ? (
            <AppText size={14} color={colors.gold} center>
              {message}
            </AppText>
          ) : null}

          <GameButton
            title={mode === 'signIn' ? 'Sign in' : 'Create account'}
            onPress={submit}
            disabled={busy || !email || password.length < 6}
          />
          <GameButton title="Play as guest" variant="ghost" icon="game-controller" onPress={playAsGuest} disabled={busy} />

          <Pressable onPress={() => setMode(mode === 'signIn' ? 'signUp' : 'signIn')} style={{ padding: 8 }}>
            <AppText color={colors.textDim} center>
              {mode === 'signIn' ? 'New here? ' : 'Have an account? '}
              <AppText weight="bold" color={colors.primary}>
                {mode === 'signIn' ? 'Create an account' : 'Sign in'}
              </AppText>
            </AppText>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, paddingHorizontal: 24, gap: 24, alignItems: 'stretch' },
  mascot: {
    alignSelf: 'center',
    width: 120,
    height: 120,
    borderRadius: 36,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 8,
    borderColor: colors.goldDark,
  },
  form: { gap: 12 },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
});
