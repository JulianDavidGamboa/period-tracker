import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { useSendEmailCode, useVerifyEmailCode } from '@/data';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { Body, ErrorText, Title } from '@/ui/text';
import { TextField } from '@/ui/TextField';

export default function Code() {
  const { email, createUser } = useLocalSearchParams<{ email: string; createUser: string }>();
  const [code, setCode] = useState('');
  const verify = useVerifyEmailCode();
  const resend = useSendEmailCode();

  return (
    <Screen back>
      <Title>Te enviamos un código</Title>
      <Body>Escríbelo para entrar. Lo mandamos a {email}.</Body>
      <TextField
        label="Código"
        value={code}
        onChangeText={(text) => setCode(text.replace(/\D/g, ''))}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        maxLength={10}
      />
      <Button
        label={verify.isPending ? 'Comprobando…' : 'Confirmar'}
        disabled={verify.isPending || code.length < 6}
        onPress={() => verify.mutate({ email, code })}
      />
      <Button
        label={resend.isSuccess ? '¡Listo! Código reenviado' : 'Reenviar código'}
        variant="link"
        disabled={resend.isPending}
        onPress={() => resend.mutate({ email, createUser: createUser === '1' })}
      />
      <ErrorText error={verify.error ?? resend.error} />
    </Screen>
  );
}
