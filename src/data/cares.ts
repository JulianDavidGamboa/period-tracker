/** Cuidados. La descripción se cifra con la llave de pareja: el servidor no sabe qué hizo. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { randomUUID } from 'expo-crypto';
import { useEffect } from 'react';

import { openJson, pairKey, sealJson } from '@/crypto';
import {
  careLabels,
  parseCare,
  type CareAverage,
  type CareKind,
  type CareStatus,
} from '@/domain/care';

import { coupleKey, requireKeys, type Couple } from './pairing';
import { getSupabase } from './supabase';
import { timeout } from './timeout';

export type Care = { id: string; kind: CareKind; status: CareStatus; rating: number | null };

/** Los de hoy (para él: enviados, calificados o aún pendientes) o los que ella debe calificar. */
export type CareFilter = { day: string } | { pending: true };

type Link = Pick<Couple, 'id' | 'partnerKey'>;

const caresKey = [...coupleKey, 'cares'];
const widest = Math.max(...Object.keys(careLabels).map((kind) => kind.length));
/** Relleno para que el largo de lo cifrado no diga qué cuidado fue. */
const padded = (care: CareKind) => ({ care, pad: '-'.repeat(widest - care.length) });
const context = (coupleId: string) => `luna/v1/care:${coupleId}`;
const careKey = async (userId: string, couple: Link) =>
  pairKey(await requireKeys(userId), couple.partnerKey);

export async function fetchCares(
  userId: string,
  couple: Link,
  filter: CareFilter,
): Promise<Care[]> {
  const base = getSupabase()
    .from('care_acts')
    .select('id, status, rating, payload')
    .eq('couple_id', couple.id);
  const { data, error } = await (
    'day' in filter
      ? base.or(`day.eq.${filter.day},rated_day.eq.${filter.day},status.eq.pendiente`)
      : base.eq('status', 'pendiente')
  )
    .order('created_at')
    // Los de un mismo envío comparten la hora.
    .order('id')
    .abortSignal(timeout());
  if (error) throw new Error('No pudimos revisar los cuidados. Revisa tu internet.');

  const key = await careKey(userId, couple);
  return (data as (Omit<Care, 'kind'> & { payload: string })[]).flatMap(({ payload, ...row }) => {
    // Uno que no se entienda no debe esconder los demás.
    try {
      const kind = parseCare(openJson(key, payload, context(couple.id)));
      return kind ? [{ ...row, kind }] : [];
    } catch {
      return [];
    }
  });
}

/**
 * El id de cada cuidado lo fija el teléfono y se conserva hasta que el envío salga bien: si la
 * respuesta se pierde, el reintento manda el mismo id y la base lo reconoce en vez de duplicarlo.
 */
const attempts = new Map<string, string>();
const attemptKey = (coupleId: string, day: string, kind: CareKind) => `${coupleId}:${day}:${kind}`;
const DUPLICATE = '23505';

export async function sendCares(userId: string, couple: Link, day: string, kinds: CareKind[]) {
  const key = await careKey(userId, couple);
  const keys = kinds.map((kind) => attemptKey(couple.id, day, kind));
  const { error } = await getSupabase()
    .from('care_acts')
    .insert(
      kinds.map((care, i) => {
        const attempt = keys[i] as string;
        if (!attempts.has(attempt)) attempts.set(attempt, randomUUID());
        return {
          id: attempts.get(attempt),
          couple_id: couple.id,
          day,
          payload: sealJson(key, padded(care), context(couple.id)),
        };
      }),
    )
    .abortSignal(timeout());
  // "Ya existe" quiere decir que el intento anterior sí llegó.
  if (error && error.code !== DUPLICATE) {
    throw new Error('No pudimos enviarlo. Inténtalo de nuevo.');
  }
  for (const attempt of keys) attempts.delete(attempt);
}

export function useCares(userId: string | null, couple: Link | undefined, filter: CareFilter) {
  return useQuery({
    queryKey: [...caresKey, userId, couple?.id, filter],
    queryFn: () => fetchCares(userId as string, couple as Link, filter),
    enabled: userId !== null && couple !== undefined,
    refetchInterval: 10_000,
    refetchOnWindowFocus: 'always',
  });
}

/** El último día en que ella calificó; null si nunca lo ha hecho. */
export function useCareAverage(coupleId: string | undefined) {
  return useQuery({
    queryKey: [...caresKey, 'average', coupleId],
    queryFn: async (): Promise<CareAverage | null> => {
      const { data, error } = await getSupabase()
        .from('care_average')
        .select('average, accepted, ratedAt:rated_at')
        .eq('couple_id', coupleId as string)
        .order('rated_at', { ascending: false })
        .limit(1)
        .abortSignal(timeout())
        .maybeSingle();
      if (error) throw new Error('No pudimos revisar su calificación. Revisa tu internet.');
      return data as CareAverage | null;
    },
    enabled: coupleId !== undefined,
    refetchInterval: 10_000,
    refetchOnWindowFocus: 'always',
  });
}

/** Aviso inmediato de cambios. Se llama una sola vez por teléfono, en el layout. */
export function useLiveCares(coupleId: string | undefined) {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!coupleId) return;
    const supabase = getSupabase();
    const channel = supabase
      .channel(`cares:${coupleId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'care_acts', filter: `couple_id=eq.${coupleId}` },
        () => void queryClient.invalidateQueries({ queryKey: caresKey }),
      )
      .subscribe();
    return () => void supabase.removeChannel(channel);
  }, [coupleId, queryClient]);
}

export function useSendCares(userId: string | null, couple: Link) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { day: string; kinds: CareKind[] }) => {
      if (!userId) throw new Error('No pudimos enviarlo. Inténtalo de nuevo.');
      await sendCares(userId, couple, input.day, input.kinds);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: caresKey }),
  });
}

/** `rating` null es "No fue así". `day` es la fecha de ella al calificar. */
export function useRateCare() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; rating: number | null; day: string }) => {
      const { id, rating, day } = input;
      const { error } = await getSupabase()
        .from('care_acts')
        .update({ status: rating === null ? 'rechazado' : 'aceptado', rating, rated_day: day })
        .eq('id', id)
        .eq('status', 'pendiente')
        .abortSignal(timeout());
      if (error) throw new Error('No pudimos guardar tu calificación. Inténtalo de nuevo.');
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: caresKey }),
  });
}
