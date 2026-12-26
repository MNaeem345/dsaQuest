import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors } from '@/theme/theme';
import { AppText } from './AppText';
import { GameButton } from './GameButton';

export function LoadingScreen({ error, onRetry }: { error?: string | null; onRetry?: () => void }) {
  return (
    <View style={styles.container}>
      {error ? (
        <>
          <AppText weight="bold" size={20} center>
            Couldn’t load your progress
          </AppText>
          <AppText color={colors.textDim} center>
            {error}
          </AppText>
          {onRetry ? <GameButton title="Try again" icon="refresh" onPress={onRetry} /> : null}
        </>
      ) : (
        <ActivityIndicator size="large" color={colors.primary} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 32,
    backgroundColor: colors.bg,
  },
});
