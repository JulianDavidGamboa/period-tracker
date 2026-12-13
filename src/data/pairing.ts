/**
 * Vínculo entre ella y su pareja. Lo compartido se cifra aquí con la llave de pareja:
 * el servidor no puede leerlo.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as SecureStore from 'expo-secure-store';

import {
  deriveKeys,
  fingerprint,
  generateCode,
  pairKey,
  sealJson,
  verificationDigits,
} from '@/crypto';
import { qrPayload } from '@/domain/pairing';
import type { SharedStatus } from '@/domain/shared';

import { readMasterKey } from './keys';
import { getSupabase } from './supabase';
import { timeout } from './timeout';

export const coupleKey = ['couple'];
export const publishKey = ['publish'];

const OFFLINE = 'No pudimos conectar. Revisa tu internet e inténtalo de nuevo.';
const MISMATCH = 'La llave no coincide con el código QR, así que no los vinculamos.';
/** Huella que traía el QR escaneado, hasta comprobarla contra el servidor. */
const expectedName = (userId: string) => `luna.expected.${userId}`;
/** Vínculo y llave cuyos dígitos ya confirmó ella. */
const confirmedName = (userId: string) => `luna.partner.${userId}`;

export type Couple = {
  id: string;
  partnerKey: string;
  digits: string;
  confirmed: boolean;
};

async function requireKeys(userId: string) {
  const masterKey = await readMasterKey(userId);
  if (!masterKey) throw new Error('Este teléfono no tiene tu llave. Vuelve a iniciar sesión.');
  return deriveKeys(masterKey);
}

async function removeCouple(id: string) {
  const { error } = await getSupabase()
    .from('couples')
    .delete()
    .eq('id', id)
    .abortSignal(timeout());
  if (error) throw new Error(OFFLINE);
}

/** Va atado al vínculo: uno nuevo se confirma otra vez, aunque sea la misma persona. */
const confirmation = (coupleId: string, partnerKey: string) => `${coupleId}:${partnerKey}`;

export async function fetchCouple(userId: string): Promise<Couple | null> {
  const { data, error } = await getSupabase().rpc('my_couple').abortSignal(timeout());
  if (error) throw new Error('No pudimos revisar tu vínculo. Revisa tu internet.');
  const row = (data as { couple_id: string; partner_key: string }[])[0];
  if (!row) return null;

  const expected = await SecureStore.getItemAsync(expectedName(userId));
  if (expected && expected !== fingerprint(row.partner_key)) {
    await removeCouple(row.couple_id);
    await SecureStore.deleteItemAsync(expectedName(userId));
    throw new Error(MISMATCH);
  }
  const keys = await requireKeys(userId);
  return {
    id: row.couple_id,
    partnerKey: row.partner_key,
    digits: verificationDigits(keys.publicKey, row.partner_key),
    confirmed:
      (await SecureStore.getItemAsync(confirmedName(userId))) ===
      confirmation(row.couple_id, row.partner_key),
  };
}

/** null si no hay vínculo. `poll` es cada cuántos milisegundos volver a preguntar. */
export function useCouple(userId: string | null, poll?: number) {
  return useQuery({
    queryKey: [...coupleKey, userId],
    queryFn: () => fetchCouple(userId as string),
    enabled: userId !== null,
    refetchInterval: poll,
  });
}

/** Crea un código nuevo; el anterior deja de servir. */
export function useCreateInvite(userId: string | null) {
  return useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error(OFFLINE);
      const { publicKey } = await requireKeys(userId);
      for (let attempt = 0; attempt < 3; attempt++) {
        const code = generateCode();
        const { error } = await getSupabase()
          .rpc('create_pair_invite', { p_code: code })
          .abortSignal(timeout());
        // Otra persona tiene ahora mismo ese código: se prueba con otro.
        if (error?.code === '23505') continue;
        if (error) throw new Error('No pudimos crear el código. Inténtalo de nuevo.');
        return {
          code,
          qr: qrPayload(code, fingerprint(publicKey)),
        };
      }
      throw new Error('No pudimos crear el código. Inténtalo de nuevo.');
    },
  });
}

const redeemMessages: Record<string, string> = {
  invalid: 'Ese código no sirve o ya venció. Pídele uno nuevo.',
  limit: 'Demasiados intentos. Espera 15 minutos.',
  taken: 'Tu cuenta ya está vinculada.',
  role: 'Solo la cuenta de la pareja puede usar el código.',
};

export function useRedeemInvite(userId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { code: string; fingerprint?: string }) => {
      if (!userId) throw new Error(OFFLINE);
      // Se guarda antes de canjear: si la respuesta se pierde, igual se comprueba.
      if (input.fingerprint) {
        await SecureStore.setItemAsync(expectedName(userId), input.fingerprint);
      } else {
        await SecureStore.deleteItemAsync(expectedName(userId));
      }
      const { data, error } = await getSupabase()
        .rpc('redeem_pair_invite', { p_code: input.code })
        .abortSignal(timeout());
      if (error) throw new Error(OFFLINE);
      if (data !== 'ok') throw new Error(redeemMessages[data as string] ?? OFFLINE);
      if (!input.fingerprint) return;
      // Se comprueba aquí para poder avisar: la consulta periódica reintenta y perdería el motivo.
      if (!(await fetchCouple(userId))) throw new Error(MISMATCH);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: coupleKey }),
  });
}

export async function confirmPartner(userId: string, couple: Pick<Couple, 'id' | 'partnerKey'>) {
  await SecureStore.setItemAsync(confirmedName(userId), confirmation(couple.id, couple.partnerKey));
}

export function useConfirmPartner(userId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (couple: Couple) => {
      if (!userId) throw new Error(OFFLINE);
      await confirmPartner(userId, couple);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: coupleKey }),
  });
}

export function useUnlink(userId: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (coupleId: string) => {
      if (!userId) throw new Error(OFFLINE);
      await removeCouple(coupleId);
      await SecureStore.deleteItemAsync(expectedName(userId));
      await SecureStore.deleteItemAsync(confirmedName(userId));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: coupleKey }),
  });
}

/** Publica el estado compartido. */
export function usePublishStatus() {
  return useMutation({
    mutationKey: publishKey,
    // En fila: un envío viejo no puede llegar después y deshacer lo que ella apagó.
    scope: { id: 'publish' },
    retry: 2,
    mutationFn: async (input: {
      userId: string;
      couple: Pick<Couple, 'id' | 'partnerKey'>;
      status: SharedStatus;
    }) => {
      const { userId, couple, status } = input;
      const key = pairKey(await requireKeys(userId), couple.partnerKey);
      const { error } = await getSupabase()
        .from('shared_status')
        .upsert({
          couple_id: couple.id,
          payload: sealJson(key, status, `luna/v1/shared:${couple.id}`),
          updated_at: new Date().toISOString(),
        })
        .abortSignal(timeout());
      if (error) throw new Error('No pudimos actualizar lo que ve tu pareja.');
    },
  });
}
