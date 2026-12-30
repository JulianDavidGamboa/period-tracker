import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useCouple, usePublishStatus, useSharePrefs } from '@/data';
import { sharedStatus } from '@/domain/shared';
import { useSettings } from '@/store/settings';

import { useCycle } from './useCycle';

/** Publica para la pareja cada vez que cambia lo que ella registra o comparte. */
export function usePublishShared() {
  const { userId, entries, model, today } = useCycle();
  const mascot = useSettings((s) => s.mascot);
  const couple = useCouple(userId).data;
  const coupleId = couple?.confirmed ? couple.id : undefined;
  const partnerKey = couple?.partnerKey;
  const prefs = useSharePrefs(userId, coupleId).data;
  const { mutate } = usePublishStatus();

  useEffect(() => {
    // Sin los registros cargados se publicaría un estado vacío.
    if (!userId || !coupleId || !partnerKey || !entries || !prefs) return;
    const publish = () =>
      mutate({
        userId,
        couple: { id: coupleId, partnerKey },
        build: (current) => sharedStatus(model, entries[today], today, current, mascot),
      });
    publish();
    // Si se quedó sin red, se reintenta al volver a la app.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') publish();
    });
    return () => subscription.remove();
  }, [userId, coupleId, partnerKey, entries, model, today, prefs, mascot, mutate]);
}
