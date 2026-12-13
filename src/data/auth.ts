import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';

import { isSupabaseConfigured } from './env';
import { getSupabase } from './supabase';

export type Role = 'ella' | 'pareja';

export type Session =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'signedIn'; userId: string; role: Role | null };

const errorMessages: Record<string, string> = {
  otp_expired: 'El código no es correcto o ya venció. Pide uno nuevo.',
  otp_disabled: 'No encontramos una cuenta con ese correo. Crea tu cuenta primero.',
  over_email_send_rate_limit: 'Pediste muchos códigos. Espera un momento e inténtalo de nuevo.',
  over_request_rate_limit: 'Demasiados intentos. Espera un momento e inténtalo de nuevo.',
};

/** Los errores de Auth llegan en inglés; las pantallas muestran esto. */
function inSpanish(error: { code?: string }): Error {
  return new Error(
    errorMessages[error.code ?? ''] ??
      'No pudimos conectar. Revisa tu internet e inténtalo de nuevo.',
  );
}

const exchanges = new Map<string, Promise<void>>();

/**
 * Canjea el código de Google una sola vez: en Android lo reciben tanto
 * useGoogleSignIn como la pantalla del deep link.
 */
export function exchangeGoogleCode(code: string): Promise<void> {
  let exchange = exchanges.get(code);
  if (!exchange) {
    exchange = getSupabase()
      .auth.exchangeCodeForSession(code)
      .then(({ error }) => {
        if (error) throw inSpanish(error);
      });
    exchanges.set(code, exchange);
  }
  return exchange;
}

function toRole(value: unknown): Role | null {
  return value === 'ella' || value === 'pareja' ? value : null;
}

/** Estado de la sesión, actualizado con cada cambio de Auth. */
export function useSession(): Session {
  const [session, setSession] = useState<Session>(
    isSupabaseConfigured ? { status: 'loading' } : { status: 'signedOut' },
  );

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    // Emite INITIAL_SESSION al suscribirse, así que no hace falta leerla aparte.
    const { data } = getSupabase().auth.onAuthStateChange((_event, current) => {
      setSession(
        current
          ? {
              status: 'signedIn',
              userId: current.user.id,
              role: toRole(current.user.user_metadata.role),
            }
          : { status: 'signedOut' },
      );
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return session;
}

/** Envía el código de un solo uso. Con `createUser` en false no crea cuentas nuevas. */
export function useSendEmailCode() {
  return useMutation({
    mutationFn: async ({ email, createUser }: { email: string; createUser: boolean }) => {
      const { error } = await getSupabase().auth.signInWithOtp({
        email,
        options: { shouldCreateUser: createUser },
      });
      if (error) throw inSpanish(error);
    },
  });
}

export function useVerifyEmailCode() {
  return useMutation({
    mutationFn: async ({ email, code }: { email: string; code: string }) => {
      const { error } = await getSupabase().auth.verifyOtp({ email, token: code, type: 'email' });
      if (error) throw inSpanish(error);
    },
  });
}

export function useGoogleSignIn() {
  return useMutation({
    mutationFn: async () => {
      const supabase = getSupabase();
      const redirectTo = Linking.createURL('auth/callback');
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo, skipBrowserRedirect: true },
      });
      if (error) throw inSpanish(error);

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      // Cerrar el navegador no es un error.
      if (result.type !== 'success') return;

      const code = Linking.parse(result.url).queryParams?.code;
      if (typeof code !== 'string') throw new Error('Google no devolvió un código de acceso.');
      await exchangeGoogleCode(code);
    },
  });
}

/** El rol no es un dato de salud: se guarda en claro en la cuenta. */
export function useSaveRole() {
  return useMutation({
    mutationFn: async (role: Role) => {
      const { error } = await getSupabase().auth.updateUser({ data: { role } });
      if (error) throw inSpanish(error);
    },
  });
}

export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation({
    // La siguiente sesión vuelve a revisar las llaves desde cero.
    // Los registros descifrados tampoco deben quedar en memoria.
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ['keys'] });
      queryClient.removeQueries({ queryKey: ['entries'] });
      queryClient.removeQueries({ queryKey: ['couple'] });
    },
    mutationFn: async () => {
      const { error } = await getSupabase().auth.signOut({ scope: 'local' });
      if (error) throw inSpanish(error);
    },
  });
}
