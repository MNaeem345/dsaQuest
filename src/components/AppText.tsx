import { Text, type TextProps } from 'react-native';
import { colors, fonts } from '@/theme/theme';

type Props = TextProps & {
  weight?: keyof typeof fonts;
  size?: number;
  color?: string;
  center?: boolean;
};

export function AppText({ weight = 'medium', size = 16, color = colors.text, center, style, ...rest }: Props) {
  return (
    <Text
      {...rest}
      style={[{ fontFamily: fonts[weight], fontSize: size, color }, center && { textAlign: 'center' }, style]}
    />
  );
}
