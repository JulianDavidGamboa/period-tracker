import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/useTheme';

type Props<T extends string> = {
  options: Record<T, string>;
  selected: T[];
  onPress: (id: T) => void;
};

/** Opciones tipo píldora, para elegir una o varias. */
export function Chips<T extends string>({ options, selected, onPress }: Props<T>) {
  const { colors, fonts, fontSize, spacing, radius } = useTheme();

  return (
    <View style={[styles.row, { gap: spacing.sm }]}>
      {(Object.keys(options) as T[]).map((id) => {
        const on = selected.includes(id);
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onPress(id)}
            style={[
              styles.chip,
              {
                borderRadius: radius.pill,
                paddingHorizontal: spacing.lg,
                backgroundColor: on ? colors.soft : colors.surface,
                borderColor: on ? colors.deep : colors.soft,
              },
            ]}
          >
            <Text
              style={{
                fontFamily: on ? fonts.bodyHeavy : fonts.bodySemi,
                fontSize: fontSize.sm,
                color: on ? colors.deep : colors.text,
              }}
            >
              {options[id]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: { minHeight: 44, justifyContent: 'center', borderWidth: 2 },
});
