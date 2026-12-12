import { Text, type TextProps } from 'react-native';

import { useTheme } from '@/theme/useTheme';

export function Title({ style, ...props }: TextProps) {
  const { colors, fonts, fontSize } = useTheme();
  return (
    <Text
      accessibilityRole="header"
      style={[{ fontFamily: fonts.title, fontSize: fontSize.xl, color: colors.text }, style]}
      {...props}
    />
  );
}

export function Body({ style, ...props }: TextProps) {
  const { colors, fonts, fontSize } = useTheme();
  return (
    <Text
      style={[{ fontFamily: fonts.body, fontSize: fontSize.md, color: colors.text }, style]}
      {...props}
    />
  );
}

export function ErrorText({ error }: { error: Error | null }) {
  if (!error) return null;
  return (
    <Body accessibilityRole="alert" style={{ color: '#B3261E' }}>
      {error.message}
    </Body>
  );
}
