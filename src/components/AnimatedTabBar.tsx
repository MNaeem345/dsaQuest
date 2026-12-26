import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IconName } from '@/content/types';
import { colors, radius, spring, withAlpha } from '@/theme/theme';
import { AppText } from './AppText';

type TabIcons = { on: IconName; off: IconName; color: string };

const ICONS: Record<string, TabIcons> = {
  index: { on: 'home', off: 'home-outline', color: colors.primary },
  map: { on: 'map', off: 'map-outline', color: colors.success },
  profile: { on: 'person', off: 'person-outline', color: colors.gold },
};
const FALLBACK: TabIcons = { on: 'ellipse', off: 'ellipse-outline', color: colors.primary };

/**
 * Floating tab bar: a glowing pill springs to the selected tab and changes colour
 * on the way, while the icon pops up and the label fades in.
 */
export function AnimatedTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const [barWidth, setBarWidth] = useState(0);
  const tabWidth = barWidth / state.routes.length;
  const x = useSharedValue(0);

  const tabColors = state.routes.map((r) => (ICONS[r.name] ?? FALLBACK).color);
  const fillColors = tabColors.map((c) => withAlpha(c, 0.18));

  useEffect(() => {
    if (tabWidth > 0) x.value = withSpring(state.index * tabWidth, spring);
  }, [state.index, tabWidth, x]);

  const slotStyle = useAnimatedStyle(() => ({
    width: tabWidth,
    transform: [{ translateX: x.value }],
  }));

  const pillStyle = useAnimatedStyle(() => {
    if (tabWidth <= 0 || tabColors.length < 2) {
      return { borderColor: tabColors[0], backgroundColor: fillColors[0] };
    }
    const input = tabColors.map((_, i) => i * tabWidth);
    return {
      borderColor: interpolateColor(x.value, input, tabColors),
      backgroundColor: interpolateColor(x.value, input, fillColors),
    };
  });

  return (
    <View style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.bar} onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}>
        {barWidth > 0 && (
          <Animated.View style={[styles.slot, slotStyle]} pointerEvents="none">
            <Animated.View style={[styles.pill, pillStyle]} />
          </Animated.View>
        )}

        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label = typeof options.title === 'string' ? options.title : route.name;
          const focused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              void Haptics.selectionAsync();
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <TabItem
              key={route.key}
              label={label}
              focused={focused}
              icons={ICONS[route.name] ?? FALLBACK}
              onPress={onPress}
            />
          );
        })}
      </View>
    </View>
  );
}

function TabItem({
  label,
  focused,
  icons,
  onPress,
}: {
  label: string;
  focused: boolean;
  icons: TabIcons;
  onPress: () => void;
}) {
  const progress = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    progress.value = withSpring(focused ? 1 : 0, spring);
  }, [focused, progress]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: interpolate(progress.value, [0, 1], [7, -2]) },
      { scale: interpolate(progress.value, [0, 1], [1, 1.18]) },
    ],
  }));

  const labelStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ translateY: interpolate(progress.value, [0, 1], [8, 0]) }],
  }));

  return (
    <Pressable
      onPress={onPress}
      style={styles.item}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
    >
      <Animated.View style={iconStyle}>
        <Ionicons name={focused ? icons.on : icons.off} size={24} color={focused ? icons.color : colors.textDim} />
      </Animated.View>
      <Animated.View style={labelStyle}>
        <AppText weight="semibold" size={12} color={icons.color}>
          {label}
        </AppText>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
  },
  bar: {
    flexDirection: 'row',
    height: 68,
    borderRadius: radius.lg,
    backgroundColor: colors.bgElevated,
    borderWidth: 2,
    borderColor: colors.border,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 12,
  },
  slot: { position: 'absolute', top: 0, bottom: 0, left: 0, padding: 7 },
  pill: { flex: 1, borderRadius: 18, borderWidth: 2 },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
});
