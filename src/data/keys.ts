import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as SecureStore from 'expo-secure-store';

import { CryptoError, deriveKeys, unwrapMasterKey, wrapMasterKey, type KeyBackup } from '@/crypto';
import { fromBase64Url, toBase64Url } from '@/crypto/encoding';
import { keyState, type KeyState } from '@/domain/keyState';

import type { Role } from './auth';
import { getSupabase } from './supabase';

export type KeyStatus = KeyState | 'loading' | 'error';

const OFFLINE = 'No pudimos conectar. Revisa tu internet e inténtalo de nuevo.';
const storeName = (userId: string) => `luna.master.${userId}`;
const queryKey = (userId: string) => ['keys', userId];

/** La llave maestra de este teléfono, si ya la tiene. */
export async function readMasterKey(userId: string): Promise<Uint8Array | null> {
  const stored = await SecureStore.getItemAsync(storeName(userId));
  return stored ? fromBase64Url(stored) : null;
}

function storeMasterKey(userId: string, masterKey: Uint8Array): Promise<void> {
  return SecureStore.setItemAsync(storeName(userId), toBase64Url(masterKey), {
    keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

async function fetchBackup(userId: string): Promise<KeyBackup | null> {
  const { data, error } = await getSupabase()
    .from('user_keys')
    .select('wrapped_key, kdf')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data ? { wrappedKey: data.wrapped_key, kdf: data.kdf } : null;
}

async function resolveState(userId: string): Promise<KeyState> {
  const masterKey = await readMasterKey(userId);
  const profile = await getSupabase()
    .from('profiles')
    .select('public_key')
    .eq('id', userId)
    .maybeSingle();
  if (profile.error) throw profile.error;

  return keyState({
    localPublicKey: masterKey ? deriveKeys(masterKey).publicKey : null,
    serverPublicKey: profile.data?.public_key ?? null,
    hasBackup: (await fetchBackup(userId)) !== null,
  });
}

export function useKeyStatus(userId: string | null): { status: KeyStatus; retry: () => void } {
  const query = useQuery({
    queryKey: queryKey(userId ?? ''),
    queryFn: () => resolveState(userId as string),
    enabled: userId !== null,
    staleTime: Infinity,
  });

  return {
    status: query.data ?? (query.isError && !query.isFetching ? 'error' : 'loading'),
    retry: () => void query.refetch(),
  };
}

type SaveInput = {
  userId: string;
  role: Role;
  masterKey: Uint8Array;
  phrase: string;
  /** true para pisar un respaldo anterior (frase nueva o empezar de cero). */
  replace: boolean;
};

/** Sube el respaldo y la llave pública, y guarda la llave maestra en el teléfono. */
export function useSaveKeys() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, role, masterKey, phrase, replace }: SaveInput) => {
      const backup = await wrapMasterKey(masterKey, phrase, userId);
      const { error } = await getSupabase().rpc('save_key_material', {
        p_wrapped_key: backup.wrappedKey,
        p_kdf: backup.kdf,
        p_public_key: deriveKeys(masterKey).publicKey,
        p_role: role,
        p_replace: replace,
      });
      if (error?.code === '23505') {
        // Otro teléfono ya creó el respaldo: toca escribir esa frase.
        await queryClient.invalidateQueries({ queryKey: queryKey(userId) });
        throw new Error('Tu cuenta ya tiene una frase de recuperación.');
      }
      if (error) throw new Error('No pudimos guardar tu respaldo. Inténtalo de nuevo.');
      await storeMasterKey(userId, masterKey);
    },
    onSuccess: (_data, { userId }) => queryClient.setQueryData(queryKey(userId), 'ready'),
  });
}

const recoverMessages = {
  'bad-phrase': 'Revisa las 12 palabras: falta alguna o hay una mal escrita.',
  'wrong-phrase': 'Esa frase no abre los datos de esta cuenta.',
  'bad-data': 'El respaldo de tu cuenta está dañado.',
};

export function useRecoverKeys() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { userId: string; role: Role; phrase: string }) => {
      const { userId, role, phrase } = input;
      let masterKey: Uint8Array;
      try {
        const backup = await fetchBackup(userId);
        if (!backup) throw new CryptoError('bad-data');
        masterKey = await unwrapMasterKey(backup, phrase, userId);
      } catch (error) {
        throw new Error(error instanceof CryptoError ? recoverMessages[error.code] : OFFLINE);
      }
      const { error } = await getSupabase()
        .from('profiles')
        .upsert({ id: userId, role, public_key: deriveKeys(masterKey).publicKey });
      if (error) throw new Error(OFFLINE);
      await storeMasterKey(userId, masterKey);
    },
    onSuccess: (_data, { userId }) => queryClient.setQueryData(queryKey(userId), 'ready'),
  });
}
