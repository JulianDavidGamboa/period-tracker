import { TextInput, View, type TextInputProps } from 'react-native';

import { useTheme } from '@/theme/useTheme';

import { Body } from './text';

type Props = TextInputProps & { label: string };

export function TextField({ label, style, ...props }: Props) {
  const { colors, fonts, fontSize, spacing, radius } = useTheme();

  return (
    <View style={{ gap: spacing.xs }}>
      <Body style={{ fontFamily: fonts.bodyHeavy, fontSize: fontSize.sm }}>{label}</Body>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={`${colors.text}80`}
        style={[
          {
            height: 52,
            borderWidth: 2,
            borderColor: colors.soft,
            borderRadius: radius.sm,
            paddingHorizontal: spacing.lg,
            backgroundColor: colors.surface,
            fontFamily: fonts.body,
            fontSize: fontSize.md,
            color: colors.text,
          },
          style,
        ]}
        {...props}
      />
    </View>
  );
}
