// Expo inlines EXPO_PUBLIC_* values at build time. They must be read with the
// full `process.env.EXPO_PUBLIC_NAME` expression (no destructuring) to work.
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('YOUR-PROJECT-REF')) {
  throw new Error(
    'Supabase is not configured. Copy .env.example to .env, add your project URL and anon key, then restart `npx expo start -c`.',
  );
}

export const env = { supabaseUrl, supabaseAnonKey };
