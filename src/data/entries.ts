/** Registros diarios. Se cifran y descifran aquí: al servidor solo llegan bloques opacos. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { dateIndex, deriveKeys, openJson, sealJson } from '@/crypto';
import { todayIso } from '@/domain/dates';
import { parseEntry, stampMood, type DailyEntry } from '@/domain/entry';

import { readMasterKey } from './keys';
import { getSupabase } from './supabase';
import { timeout } from './timeout';

/** Registros por fecha (AAAA-MM-DD). */
export type Entries = Record<string, DailyEntry>;

const PAGE = 500;
export const entriesKey = ['entries'];

const context = (userId: string, dayId: string) => `luna/v1/entry:${userId}:${dayId}`;

async function requireKeys(userId: string) {
  const masterKey = await readMasterKey(userId);
  if (!masterKey) throw new Error('Este teléfono no tiene tu llave. Vuelve a iniciar sesión.');
  return deriveKeys(masterKey);
}

async function fetchEntries(userId: string): Promise<Entries> {
  const { dataKey } = await requireKeys(userId);
  const entries: Entries = {};
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await getSupabase()
      .from('cycle_entries')
      .select('day_id, payload')
      .eq('user_id', userId)
      .order('day_id')
      .range(from, from + PAGE - 1)
      .abortSignal(timeout());
    if (error) throw new Error('No pudimos cargar tus registros. Revisa tu internet.');

    for (const row of data) {
      try {
        const entry = parseEntry(
          openJson(dataKey, row.payload, context(userId, row.day_id as string)),
        );
        if (entry) entries[entry.date] = entry;
      } catch {
        // Un bloque ilegible (de una llave anterior) no debe ocultar los demás.
      }
    }
    if (data.length < PAGE) return entries;
  }
}

export function useEntries(userId: string | null) {
  return useQuery({
    queryKey: [...entriesKey, userId],
    queryFn: () => fetchEntries(userId as string),
    enabled: userId !== null,
  });
}

export function useSaveEntry(userId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (entry: DailyEntry) => {
      if (!userId) throw new Error('Inicia sesión para guardar.');
      const { dataKey, indexKey } = await requireKeys(userId);
      const dayId = dateIndex(indexKey, entry.date);
      const now = new Date();
      const previous = queryClient.getQueryData<Entries>([...entriesKey, userId])?.[entry.date];
      const stamped = stampMood(entry, previous, todayIso(now), now.toISOString());
      const { error } = await getSupabase()
        .from('cycle_entries')
        .upsert({
          user_id: userId,
          day_id: dayId,
          payload: sealJson(dataKey, stamped, context(userId, dayId)),
          updated_at: new Date().toISOString(),
        })
        .abortSignal(timeout());
      if (error) throw new Error('No pudimos guardar tu registro. Inténtalo de nuevo.');
      return stamped;
    },
    onSuccess: async (entry) => {
      const queryKey = [...entriesKey, userId];
      await queryClient.cancelQueries({ queryKey });
      const current = queryClient.getQueryData<Entries>(queryKey);
      if (current) queryClient.setQueryData(queryKey, { ...current, [entry.date]: entry });
      // Sin datos previos se vuelven a pedir, sin hacer esperar al guardado.
      else void queryClient.invalidateQueries({ queryKey });
    },
  });
}
