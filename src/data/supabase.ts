import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import { env, isSupabaseConfigured } from './env';
import './webcrypto';

/**
 * Cliente único de Supabase. Solo se importa dentro de src/data:
 * pantallas y hooks usan las funciones de src/data, nunca el cliente directo.
 * Así el backend queda aislado y se puede cambiar sin tocar la UI.
 *
 * La sesión de Auth se guarda en AsyncStorage (el token supera el límite de
 * tamaño de SecureStore). Las llaves de cifrado E2E irán en SecureStore.
 */
let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase no está configurado. Copia .env.example a .env y completa ' +
        'EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY.',
    );
  }
  if (!client) {
    client = createClient(env.supabaseUrl, env.supabaseKey, {
      auth: {
        storage: Platform.OS === 'web' ? undefined : AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
        flowType: 'pkce',
      },
    });

    // Refresca el token solo mientras la app está en primer plano.
    if (Platform.OS !== 'web') {
      AppState.addEventListener('change', (state) => {
        if (state === 'active') client?.auth.startAutoRefresh();
        else client?.auth.stopAutoRefresh();
      });
    }
  }
  return client;
}
