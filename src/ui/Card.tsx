import { View, type ViewProps } from 'react-native';

import { useTheme } from '@/theme/useTheme';

export function Card({ style, ...props }: ViewProps) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radius.sm,
          padding: spacing.lg,
          gap: spacing.sm,
          boxShadow: `0 4px 16px ${colors.shadow}`,
        },
        style,
      ]}
      {...props}
    />
  );
}
