import { router } from 'expo-router';
import { useState } from 'react';

import { useSettings } from '@/store/settings';
import { Button } from '@/ui/Button';
import { EmailAccessForm } from '@/ui/EmailAccessForm';
import { Screen } from '@/ui/Screen';
import { TermsCheckbox } from '@/ui/TermsCheckbox';
import { Body, Title } from '@/ui/text';

export default function Signup() {
  const role = useSettings((s) => s.pendingRole);
  const [accepted, setAccepted] = useState(false);

  return (
    <Screen back>
      <Title>Crea tu cuenta</Title>
      <Body>
        {role === 'pareja'
          ? 'Vas a acompañar a tu pareja. Después ingresa su código.'
          : 'Vas a llevar tu ciclo. Luego podrás vincular a tu pareja.'}
      </Body>
      <TermsCheckbox checked={accepted} onChange={setAccepted} />
      <EmailAccessForm createUser disabled={!accepted} />
      <Button
        label="¿Ya tienes cuenta? Inicia sesión"
        variant="link"
        onPress={() => router.push('/login')}
      />
    </Screen>
  );
}
