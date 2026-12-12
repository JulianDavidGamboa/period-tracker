import { Pressable, StyleSheet, Text } from 'react-native';

import { useTheme } from '@/theme/useTheme';

type Props = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'link';
  disabled?: boolean;
};

export function Button({ label, onPress, variant = 'primary', disabled = false }: Props) {
  const { colors, fonts, fontSize, radius } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { borderRadius: radius.pill },
        variant === 'primary' && { backgroundColor: colors.deep },
        variant === 'outline' && {
          backgroundColor: colors.surface,
          borderColor: colors.primary,
          borderWidth: 2,
        },
        variant === 'link' && styles.link,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={{
          fontFamily: fonts.bodyHeavy,
          fontSize: variant === 'link' ? fontSize.sm : fontSize.md,
          color: variant === 'primary' ? colors.surface : colors.deep,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 54, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  link: { minHeight: 44 },
  disabled: { opacity: 0.5 },
  pressed: { transform: [{ scale: 0.96 }] },
});
