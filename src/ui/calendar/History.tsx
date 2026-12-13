import { Pressable, View } from 'react-native';

import { addDays, dayInfo, topSymptom, type CycleModel } from '@/domain/cycle';
import { shortDate } from '@/domain/dates';
import { symptomLabels, type DailyEntry } from '@/domain/entry';
import { useTheme } from '@/theme/useTheme';
import { Card } from '@/ui/Card';
import { Body, Title } from '@/ui/text';

type Props = {
  model: CycleModel;
  entries: DailyEntry[];
  today: string;
  onOpen: (month: string) => void;
};

export function History({ model, entries, today, onOpen }: Props) {
  const { colors, fonts, fontSize, spacing, radius } = useTheme();
  const bold = { fontFamily: fonts.bodyHeavy };
  const small = { fontSize: fontSize.sm };

  return (
    <>
      <Title>Historial de ciclos</Title>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        {[
          ['Ciclo promedio', model.cycleLength],
          ['Periodo promedio', model.periodLength],
        ].map(([label, value]) => (
          <Card key={label} style={{ flex: 1 }}>
            <Body style={small}>{label}</Body>
            <Body style={bold}>{value} días</Body>
          </Card>
        ))}
      </View>

      {model.cycles
        .slice(-6)
        .reverse()
        .map((cycle) => {
          const current = cycle.length === null;
          const day = current ? (dayInfo(model, today, today).cycleDay ?? 1) : 1;
          const total = cycle.length ?? Math.max(model.cycleLength, day);
          const end = addDays(cycle.start, total - 1);
          const symptom = topSymptom(entries, cycle.start, end);
          return (
            <Pressable
              key={cycle.start}
              accessibilityRole="button"
              onPress={() => onOpen(cycle.start.slice(0, 7))}
            >
              <Card>
                <Body style={bold}>
                  {shortDate(cycle.start)} – {current ? 'hoy' : shortDate(end)}
                </Body>
                <Body style={small}>{current ? `En curso · día ${day}` : `${total} días`}</Body>
                <View
                  style={{
                    height: 10,
                    borderRadius: radius.pill,
                    backgroundColor: colors.soft,
                    overflow: 'hidden',
                  }}
                >
                  <View
                    style={{
                      height: 10,
                      width: `${Math.min(100, (cycle.periodLength / total) * 100)}%`,
                      backgroundColor: colors.primary,
                    }}
                  />
                </View>
                <Body style={small}>
                  {cycle.periodLength} días de periodo
                  {symptom ? ` · ${symptomLabels[symptom].toLowerCase()}` : ''}
                </Body>
              </Card>
            </Pressable>
          );
        })}
    </>
  );
}
