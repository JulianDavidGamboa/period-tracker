import { useMemo } from 'react';

import { useEntries, useSession } from '@/data';
import { buildModel } from '@/domain/cycle';

import { useToday } from './useToday';

/** Registros de ella, el modelo de su ciclo y el día de hoy. */
export function useCycle() {
  const session = useSession();
  const userId = session.status === 'signedIn' ? session.userId : null;
  const query = useEntries(userId);
  const today = useToday();

  const model = useMemo(
    () =>
      buildModel(
        Object.values(query.data ?? {}).flatMap(({ date, flow }) => (flow ? [{ date, flow }] : [])),
      ),
    [query.data],
  );

  return { userId, query, entries: query.data, model, today };
}
