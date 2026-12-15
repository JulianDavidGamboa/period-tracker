import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { dayInfo } from '@/domain/cycle';
import { addMonths, monthTitle } from '@/domain/dates';
import { useTheme } from '@/theme/useTheme';
import { Button } from '@/ui/Button';
import { DayModal } from '@/ui/calendar/DayModal';
import { History } from '@/ui/calendar/History';
import { Legend, MonthGrid } from '@/ui/calendar/MonthGrid';
import { Card } from '@/ui/Card';
import { Loading } from '@/ui/Loading';
import { Screen } from '@/ui/Screen';
import { Body, Title } from '@/ui/text';
import { useCycle } from '@/ui/useCycle';

export default function Calendar() {
  const { colors, fonts } = useTheme();
  const { query, entries, model, today } = useCycle();
  const current = today.slice(0, 7);
  const [month, setMonth] = useState(current);
  const [selected, setSelected] = useState<string | null>(null);
  const info = (date: string) => (model ? dayInfo(model, date, today) : null);

  // 12 meses atrás y 3 adelante.
  const arrow = (step: -1 | 1) => {
    const target = addMonths(month, step);
    // Desde un mes más viejo (abierto desde el historial) se puede volver hacia hoy.
    const off = step < 0 ? target < addMonths(current, -12) : target > addMonths(current, 3);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={step < 0 ? 'Mes anterior' : 'Mes siguiente'}
        disabled={off}
        onPress={() => setMonth(target)}
        style={[styles.arrow, off && styles.off]}
      >
        <Body style={{ fontFamily: fonts.bodyHeavy, color: colors.deep }}>
          {step < 0 ? '‹' : '›'}
        </Body>
      </Pressable>
    );
  };

  return (
    <Screen tabs>
      <Title>Calendario</Title>
      {!entries ? (
        <Loading error={query.error} retry={() => void query.refetch()} />
      ) : (
        <>
          <Card>
            <View style={styles.header}>
              {arrow(-1)}
              <Body style={{ fontFamily: fonts.bodyHeavy }}>{monthTitle(month)}</Body>
              {arrow(1)}
            </View>
            <MonthGrid
              month={month}
              today={today}
              selected={selected}
              info={info}
              onSelect={setSelected}
            />
            <Legend />
          </Card>
          {month !== current && (
            <Button label="Volver a hoy" variant="link" onPress={() => setMonth(current)} />
          )}
          <Body>Toca un día para ver cómo se sintió</Body>

          {model ? (
            <History
              model={model}
              entries={Object.values(entries)}
              today={today}
              onOpen={setMonth}
            />
          ) : (
            <Body>
              Toca los días de tu último periodo y agrega el flujo: con eso empieza la predicción.
            </Body>
          )}
        </>
      )}
      {selected && (
        <DayModal
          date={selected}
          today={today}
          info={info(selected)}
          entry={entries?.[selected]}
          onClose={() => setSelected(null)}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.3 },
});
