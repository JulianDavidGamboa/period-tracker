import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { DayInfo } from '@/domain/cycle';
import { longDate, monthGrid } from '@/domain/dates';
import { useTheme } from '@/theme/useTheme';

type Props = {
  month: string;
  today: string;
  selected: string | null;
  info: (date: string) => DayInfo | null;
  onSelect: (date: string) => void;
};

/** Marcas de un día: periodo relleno o previsto, ventana fértil y ovulación. */
function useMarks() {
  const { colors } = useTheme();
  return (day: DayInfo | null) => ({
    backgroundColor:
      day?.period === 'registered' ? colors.primary : day?.fertile ? colors.soft : 'transparent',
    borderColor:
      day?.period === 'predicted' ? colors.primary : day?.ovulation ? colors.deep : 'transparent',
    borderStyle: day?.period === 'predicted' ? ('dashed' as const) : ('solid' as const),
  });
}

export function MonthGrid({ month, today, selected, info, onSelect }: Props) {
  const { colors, fonts, fontSize } = useTheme();
  const marks = useMarks();
  const text = { fontSize: fontSize.sm, color: colors.text };

  return (
    <View style={styles.grid}>
      {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((letter, i) => (
        <Text key={i} style={[styles.cell, styles.weekday, text, { fontFamily: fonts.bodyHeavy }]}>
          {letter}
        </Text>
      ))}
      {monthGrid(month).map((date, i) =>
        date ? (
          <Pressable
            key={date}
            accessibilityRole="button"
            accessibilityLabel={longDate(date)}
            onPress={() => onSelect(date)}
            style={styles.cell}
          >
            <View
              style={[
                styles.day,
                marks(info(date)),
                date === selected && { borderColor: colors.text, borderStyle: 'solid' },
              ]}
            >
              <Text style={[text, { fontFamily: date === today ? fonts.bodyHeavy : fonts.body }]}>
                {Number(date.slice(8))}
              </Text>
            </View>
          </Pressable>
        ) : (
          <View key={`blank-${i}`} style={styles.cell} />
        ),
      )}
    </View>
  );
}

export function Legend() {
  const { colors, fonts, fontSize, spacing } = useTheme();
  const marks = useMarks();
  const day = { cycleDay: null, phase: null, period: null, fertile: false, ovulation: false };
  const items: [string, DayInfo][] = [
    ['Periodo', { ...day, period: 'registered' }],
    ['Previsto', { ...day, period: 'predicted' }],
    ['Fértil', { ...day, fertile: true }],
    ['Ovulación', { ...day, ovulation: true }],
  ];

  return (
    <View style={[styles.legend, { gap: spacing.md }]}>
      {items.map(([label, sample]) => (
        <View key={label} style={[styles.item, { gap: spacing.xs }]}>
          <View style={[styles.dot, marks(sample)]} />
          <Text style={{ fontFamily: fonts.body, fontSize: fontSize.xs, color: colors.text }}>
            {label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, height: 44, alignItems: 'center', justifyContent: 'center' },
  weekday: { textAlign: 'center', height: 24 },
  day: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
  item: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
});
