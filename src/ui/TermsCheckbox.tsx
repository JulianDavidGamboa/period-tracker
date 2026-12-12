import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/useTheme';

import { Body } from './text';

type Props = { checked: boolean; onChange: (checked: boolean) => void };

export function TermsCheckbox({ checked, onChange }: Props) {
  const { colors, fontSize, spacing } = useTheme();

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={() => onChange(!checked)}
      style={[styles.terms, { gap: spacing.md }]}
    >
      <View
        style={[
          styles.box,
          { borderColor: colors.deep, backgroundColor: checked ? colors.deep : colors.surface },
        ]}
      >
        <Body style={{ color: colors.surface }}>{checked ? '✓' : ''}</Body>
      </View>
      <Body style={[styles.copy, { fontSize: fontSize.sm }]}>
        Acepto los términos y la política de privacidad. Mis datos de salud son solo míos.
      </Body>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  terms: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  box: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { flex: 1 },
});
