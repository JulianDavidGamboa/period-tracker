import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { View } from 'react-native';

import { useSettings } from '@/store/settings';
import { Button } from '@/ui/Button';
import { EmailAccessForm } from '@/ui/EmailAccessForm';
import { Float, Mascot } from '@/ui/mascot';
import { Screen } from '@/ui/Screen';
import { Body, Title } from '@/ui/text';

export default function Login() {
  const mascot = useSettings((s) => s.mascot);

  const setPendingRole = useSettings((s) => s.setPendingRole);

  // Un registro abandonado no debe decidir el rol de quien entra por aquí.
  useFocusEffect(useCallback(() => setPendingRole(null), [setPendingRole]));

  return (
    <Screen back>
      <View style={{ alignItems: 'center' }}>
        <Float>
          <Mascot kind={mascot} accessory="corazones" size={110} />
        </Float>
        <Title>¡Qué bueno verte!</Title>
        <Body>Inicia sesión para seguir tu ciclo</Body>
      </View>
      <EmailAccessForm createUser={false} />
      <Button
        label="¿Aún no tienes cuenta? Crea tu cuenta"
        variant="link"
        onPress={() => router.push('/role')}
      />
    </Screen>
  );
}
