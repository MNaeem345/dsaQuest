import { Platform } from 'react-native';

export const colors = {
  bg: '#1B1035',
  bgElevated: '#24164A',
  card: '#2F2063',
  border: '#46358A',
  text: '#FFFFFF',
  textDim: '#B9AEE0',
  primary: '#7C5CFF',
  primaryDark: '#5A3FD6',
  success: '#2EE59D',
  successDark: '#1BAE73',
  danger: '#FF5C7A',
  dangerDark: '#CF3E5B',
  gold: '#FFD24C',
  goldDark: '#D6A626',
  flame: '#FF8A3D',
  locked: '#5D5480',
  lockedDark: '#433C61',
} as const;

export const fonts = {
  regular: 'Fredoka_400Regular',
  medium: 'Fredoka_500Medium',
  semibold: 'Fredoka_600SemiBold',
  bold: 'Fredoka_700Bold',
} as const;

export const mono = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' });

export const radius = { sm: 10, md: 16, lg: 24, pill: 999 } as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;

export const spring = { damping: 16, stiffness: 180, mass: 0.8 } as const;

/** '#RRGGBB' -> 'rgba(r,g,b,a)' */
export function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
