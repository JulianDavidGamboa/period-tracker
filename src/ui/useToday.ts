import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { todayIso } from '@/domain/dates';

/** El día de hoy, que cambia aunque la pantalla quede abierta pasada la medianoche. */
export function useToday(): string {
  const [today, setToday] = useState(() => todayIso(new Date()));

  useEffect(() => {
    const check = () => setToday(todayIso(new Date()));
    const timer = setInterval(check, 30_000);
    const subscription = AppState.addEventListener('change', check);
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  return today;
}
