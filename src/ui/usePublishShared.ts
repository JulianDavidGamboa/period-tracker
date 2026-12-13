import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useCouple, usePublishStatus } from '@/data';
import { sharedStatus, SHARE_NOTHING } from '@/domain/shared';
import { useSettings } from '@/store/settings';

import { useCycle } from './useCycle';

/** Publica para la pareja cada vez que cambia lo que ella registra o comparte. */
export function usePublishShared() {
  const { userId, entries, model, today } = useCycle();
  const couple = useCouple(userId).data;
  const sharing = useSettings((s) => s.sharing);
  const { mutate } = usePublishStatus();

  // Sin los registros cargados se publicaría un estado vacío.
  const ready = userId && couple?.confirmed && entries;
  const prefs = couple && sharing?.coupleId === couple.id ? sharing.prefs : SHARE_NOTHING;
  const status = ready ? JSON.stringify(sharedStatus(model, entries[today], today, prefs)) : null;
  const coupleId = couple?.id;
  const partnerKey = couple?.partnerKey;

  useEffect(() => {
    if (!status || !userId || !coupleId || !partnerKey) return;
    const publish = () =>
      mutate({
        userId,
        couple: { id: coupleId, partnerKey },
        status: JSON.parse(status),
      });
    publish();
    // Si se quedó sin red, se reintenta al volver a la app.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') publish();
    });
    return () => subscription.remove();
  }, [status, userId, coupleId, partnerKey, mutate]);
}
