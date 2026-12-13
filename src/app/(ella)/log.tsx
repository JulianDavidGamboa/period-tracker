import { dayInfo } from '@/domain/cycle';
import { longDate } from '@/domain/dates';
import { EntryEditor } from '@/ui/entry/EntryEditor';
import { Screen } from '@/ui/Screen';
import { Body, Title } from '@/ui/text';
import { useCycle } from '@/ui/useCycle';

export default function Log() {
  const { model, today } = useCycle();
  const cycleDay = model && dayInfo(model, today, today).cycleDay;

  return (
    <Screen tabs>
      <Title>¿Cómo te sientes?</Title>
      <Body>
        Hoy, {longDate(today).toLowerCase()}
        {cycleDay ? ` · día ${cycleDay}` : ''}
      </Body>
      <EntryEditor date={today} />
    </Screen>
  );
}
