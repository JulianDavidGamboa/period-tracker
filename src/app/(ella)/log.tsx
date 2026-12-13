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
  // Se sigue al día de hoy, salvo que haya algo sin guardar: cambiar de día lo borraría.
  const [pinned, setPinned] = useState<string | null>(null);
  const date = pinned ?? today;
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
        <Button label="Ir a hoy" variant="outline" onPress={() => setPinned(null)} />
      )}
      <EntryEditor
        date={date}
        // Guardar un día que ya pasó no salta al de hoy sin que se vea la confirmación.
        onUnsaved={(unsaved) => setPinned(unsaved || date !== today ? date : null)}
      />
    </Screen>
  );
}
