import { useState } from 'react';

import { dayInfo } from '@/domain/cycle';
import { longDate } from '@/domain/dates';
import { Button } from '@/ui/Button';
import { EntryEditor } from '@/ui/entry/EntryEditor';
import { Screen } from '@/ui/Screen';
import { Body, Title } from '@/ui/text';
import { useCycle } from '@/ui/useCycle';

export default function Log() {
  const { model, today } = useCycle();
  // Pasada la medianoche no se cambia de día solo: se perdería lo escrito sin guardar.
  const [date, setDate] = useState(today);
  const cycleDay = model && dayInfo(model, date, today).cycleDay;
  const day = longDate(date).toLowerCase();

  return (
    <Screen tabs>
      <Title>¿Cómo te sientes?</Title>
      <Body>
        {date === today ? `Hoy, ${day}` : `Ya es otro día. Este registro es del ${day}`}
        {cycleDay ? ` · día ${cycleDay}` : ''}
      </Body>
      {date !== today && (
        <Button label="Ir a hoy" variant="outline" onPress={() => setDate(today)} />
      )}
      <EntryEditor date={date} />
    </Screen>
  );
}
