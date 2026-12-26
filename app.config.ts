import type { ExpoConfig } from 'expo/config';

// Expo automatically loads .env and inlines any EXPO_PUBLIC_* variable into the app.
// Anything WITHOUT that prefix stays on your machine and never ships in the app.
const config: ExpoConfig = {
  name: 'DSA Quest',
  slug: 'dsa-quest',
  scheme: 'dsaquest',
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'dark',
  backgroundColor: '#1B1035',
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.example.dsaquest',
  },
  android: {
    package: 'com.example.dsaquest',
    edgeToEdgeEnabled: true,
  },
  plugins: ['expo-router', 'expo-font', 'expo-splash-screen'],
};

export default config;
