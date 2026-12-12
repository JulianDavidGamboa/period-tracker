import { router } from 'expo-router';
import { useState } from 'react';

import { isSupabaseConfigured, useGoogleSignIn, useSendEmailCode } from '@/data';

import { Button } from './Button';
import { Body, ErrorText } from './text';
import { TextField } from './TextField';

type Props = {
  /** true al crear la cuenta; false al iniciar sesión. */
  createUser: boolean;
  disabled?: boolean;
};

/** Correo con código de un solo uso, o Google. */
export function EmailAccessForm({ createUser, disabled = false }: Props) {
  const [email, setEmail] = useState('');
  const sendCode = useSendEmailCode();
  const google = useGoogleSignIn();

  const address = email.trim().toLowerCase();
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address);
  const busy = sendCode.isPending || google.isPending;
  const blocked = disabled || busy || !isSupabaseConfigured;

  return (
    <>
      <TextField
        label="Correo"
        placeholder="tucorreo@ejemplo.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
      />
      <Button
        label={sendCode.isPending ? 'Enviando…' : 'Enviarme un código'}
        disabled={blocked || !validEmail}
        onPress={() =>
          sendCode.mutate(
            { email: address, createUser },
            {
              onSuccess: () =>
                router.push({
                  pathname: '/code',
                  params: { email: address, createUser: createUser ? '1' : '0' },
                }),
            },
          )
        }
      />
      <Body style={{ textAlign: 'center' }}>o</Body>
      <Button
        label="Continuar con Google"
        variant="outline"
        disabled={blocked}
        onPress={() => google.mutate()}
      />
      <ErrorText error={sendCode.error ?? google.error} />
      {!isSupabaseConfigured && (
        <Body accessibilityRole="alert">Supabase no está configurado (revisa el README).</Body>
      )}
    </>
  );
}
