import { useCares, useCouple, useSession } from '@/data';

/** Lo que ella tiene por calificar. Solo con el vínculo ya confirmado. */
export function usePendingCares() {
  const session = useSession();
  const userId = session.status === 'signedIn' ? session.userId : null;
  const data = useCouple(userId).data;
  const couple = data?.confirmed ? data : undefined;
  const cares = useCares(userId, couple, { pending: true });
  return { coupleId: couple?.id, cares: couple ? (cares.data ?? []) : [], error: cares.error };
}
