import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as SecureStore from 'expo-secure-store';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { CryptoError, deriveKeys, unwrapMasterKey, wrapMasterKey, type KeyBackup } from '@/crypto';
import { fromBase64Url, toBase64Url } from '@/crypto/encoding';
import { keyState, offlineKeyState, type KeyState } from '@/domain/keyState';
import { saveOutcome, type ServerBackup } from '@/domain/saveOutcome';

import type { Role } from './auth';
import { getSupabase } from './supabase';
import { timeout } from './timeout';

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
    .abortSignal(timeout())
    .maybeSingle();
  if (error) throw error;
  return data ? { wrappedKey: data.wrapped_key, kdf: data.kdf } : null;
}

/** Una llave local ilegible cuenta como ausente: así se ofrece escribir la frase. */
async function localPublicKey(userId: string): Promise<string | null> {
  try {
    const masterKey = await readMasterKey(userId);
    return masterKey ? deriveKeys(masterKey).publicKey : null;
  } catch {
    return null;
  }
}

async function fetchPublicKey(userId: string): Promise<string | null> {
  const { data, error } = await getSupabase()
    .from('profiles')
    .select('public_key')
    .eq('id', userId)
    .abortSignal(timeout())
    .maybeSingle();
  if (error) throw error;
  return data?.public_key ?? null;
}

async function resolveState(userId: string, firstCheck: boolean): Promise<KeyState> {
  const local = await localPublicKey(userId);
  try {
    return keyState({
      localPublicKey: local,
      serverPublicKey: await fetchPublicKey(userId),
      hasBackup: (await fetchBackup(userId)) !== null,
    });
  } catch (error) {
    // En una revisión posterior se conserva lo ya sabido: si las llaves estaban
    // bloqueadas, quedarse sin red no las desbloquea.
    const offline = firstCheck ? offlineKeyState(local) : null;
    if (offline) return offline;
    throw error;
  }
}

export function useKeyStatus(userId: string | null) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKey(userId ?? ''),
    queryFn: () => {
      const id = userId as string;
      return resolveState(id, queryClient.getQueryData(queryKey(id)) === undefined);
    },
    enabled: userId !== null,
    staleTime: Infinity,
    // Sin esto, montar la pantalla de error vuelve a consultar y entra en bucle.
    retryOnMount: false,
  });

  // Durante un reintento se sigue en la pantalla de error, no en "cargando".
  const status: KeyStatus = query.data ?? (query.errorUpdateCount > 0 ? 'error' : 'loading');

  return { status, retrying: query.isFetching, retry: () => void query.refetch() };
}

/** Al volver a la app se revisa si las llaves cambiaron en otro teléfono. */
export function useKeyRevalidation() {
  const queryClient = useQueryClient();
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void queryClient.invalidateQueries({ queryKey: ['keys'] });
    });
    return () => subscription.remove();
  }, [queryClient]);
}

const saveKeysKey = ['save-keys'];

/** true mientras se guarda un respaldo: no hay que dejar cancelar ni salir. */
export function useIsSavingKeys(): boolean {
  return useIsMutating({ mutationKey: saveKeysKey }) > 0;
}

async function readServerBackup(userId: string): Promise<ServerBackup> {
  try {
    const backup = await fetchBackup(userId);
    return { read: true, wrappedKey: backup?.wrappedKey ?? null };
  } catch {
    return { read: false };
  }
}

/** true si el respaldo del servidor ya guarda esta misma llave con esta frase. */
async function opensWith(userId: string, phrase: string, masterKey: Uint8Array): Promise<boolean> {
  try {
    const backup = await fetchBackup(userId);
    if (!backup) return false;
    const stored = await unwrapMasterKey(backup, phrase, userId);
    return toBase64Url(stored) === toBase64Url(masterKey);
  } catch {
    return false;
  }
}

type SaveInput = {
  userId: string;
  role: Role;
  masterKey: Uint8Array;
  phrase: string;
  /** true para pisar un respaldo anterior (frase nueva o empezar de cero). */
  replace: boolean;
  /** true si la llave maestra es nueva y los datos anteriores se dan por perdidos. */
  startingOver?: boolean;
};

/** Sube el respaldo y la llave pública, y guarda la llave maestra en el teléfono. */
export function useSaveKeys() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: saveKeysKey,
    mutationFn: async (input: SaveInput) => {
      const { userId, role, masterKey, phrase, replace, startingOver = false } = input;
      const backup = await wrapMasterKey(masterKey, phrase, userId);
      const { error } = await getSupabase()
        .rpc('save_key_material', {
          p_wrapped_key: backup.wrappedKey,
          p_kdf: backup.kdf,
          p_public_key: deriveKeys(masterKey).publicKey,
          p_role: role,
          p_replace: replace,
          // "Frase nueva" conserva la llave; "empezar de cero" reemplaza la que haya ahora.
          p_expected_public_key: replace
            ? startingOver
              ? await fetchPublicKey(userId).catch(() => {
                  throw new Error(OFFLINE);
                })
              : deriveKeys(masterKey).publicKey
            : null,
        })
        .abortSignal(timeout());
      if (error?.code === '40001') {
        await queryClient.invalidateQueries({ queryKey: queryKey(userId) });
        throw new Error('Tus llaves cambiaron en otro teléfono. Vuelve a abrir tu frase.');
      }
      // Un primer guardado que sí llegó se ve como repetido al reintentar.
      if (error?.code === '23505' && (await opensWith(userId, phrase, masterKey))) {
        await storeMasterKey(userId, masterKey);
        return;
      }
      if (error?.code === '23505') {
        // Otro teléfono ya creó el respaldo: toca escribir esa frase.
        await queryClient.invalidateQueries({ queryKey: queryKey(userId) });
        throw new Error('Tu cuenta ya tiene una frase de recuperación.');
      }
      if (error) {
        const outcome = saveOutcome(backup.wrappedKey, await readServerBackup(userId));
        if (outcome === 'not-saved') {
          throw new Error('No pudimos guardar tu respaldo. Inténtalo de nuevo.');
        }
        if (outcome === 'unknown') {
          throw new Error(
            'No sabemos si se guardó. No borres esta frase ni la anterior, y toca Confirmar de nuevo cuando tengas internet.',
          );
        }
      }
      await storeMasterKey(userId, masterKey);
      // Lo cifrado con la llave anterior ya no se puede leer. Si el borrado falla,
      // esos bloques se ignoran al cargar.
      if (startingOver) {
        await getSupabase()
          .from('cycle_entries')
          .delete()
          .eq('user_id', userId)
          .abortSignal(timeout());
      }
    },
    onSuccess: (_data, { userId }) => {
      queryClient.removeQueries({ queryKey: ['entries'] });
      queryClient.removeQueries({ queryKey: ['couple'] });
      queryClient.setQueryData(queryKey(userId), 'ready');
    },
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
      // Solo se corrige la llave pública; el rol de la cuenta no se toca.
      const publicKey = deriveKeys(masterKey).publicKey;
      const updated = await getSupabase()
        .from('profiles')
        .update({ public_key: publicKey })
        .eq('id', userId)
        .select('id');
      if (updated.error) throw new Error(OFFLINE);
      if (updated.data.length === 0) {
        const { error } = await getSupabase()
          .from('profiles')
          .insert({ id: userId, role, public_key: publicKey });
        if (error) throw new Error(OFFLINE);
      }
      await storeMasterKey(userId, masterKey);
    },
    onSuccess: (_data, { userId }) => {
      // Lo que hubiera en memoria puede ser de la llave anterior.
      queryClient.removeQueries({ queryKey: ['entries'] });
      queryClient.removeQueries({ queryKey: ['couple'] });
      queryClient.setQueryData(queryKey(userId), 'ready');
    },
  });
}
