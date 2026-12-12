import { router } from 'expo-router';
import { useSignOut } from '@/data';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { Body, ErrorText, Title } from '@/ui/text';

/** Vista provisional de la pareja; la vinculación llega en la fase 4. */
export default function Companion() {
  const signOut = useSignOut();

  return (
    <Screen>
      <Title>Vincúlate con tu pareja</Title>
      <Body>Muy pronto podrás escanear su código QR o escribirlo.</Body>
      <Button
        label="Generar una frase nueva"
        variant="outline"
        onPress={() => router.push('/new-phrase')}
      />
      <Button label="Cerrar sesión" variant="link" onPress={() => signOut.mutate()} />
      <ErrorText error={signOut.error} />
    </Screen>
  );
}
