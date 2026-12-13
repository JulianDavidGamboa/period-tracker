import { Redirect, useLocalSearchParams } from 'expo-router';

import { isDate, longDate, todayIso } from '@/domain/dates';
import { EntryEditor } from '@/ui/entry/EntryEditor';
import { Screen } from '@/ui/Screen';
import { Title } from '@/ui/text';

/** Registro de un día pasado, abierto desde el calendario. */
export default function LogDay() {
  const { date } = useLocalSearchParams<{ date: string }>();
  // Solo fechas reales que ya llegaron.
  if (!date || !isDate(date) || date > todayIso(new Date())) {
    return <Redirect href="/calendar" />;
  }

  return (
    <Screen back>
      <Title>{longDate(date)}</Title>
      <EntryEditor date={date} />
    </Screen>
  );
}
