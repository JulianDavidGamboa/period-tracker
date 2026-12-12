import { useKeyStatus, useSession, useSignOut } from '@/data';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { Body, Title } from '@/ui/text';

export default function KeyError() {
  const session = useSession();
  const signOut = useSignOut();
  const { retry, retrying } = useKeyStatus(session.status === 'signedIn' ? session.userId : null);

  return (
    <Screen>
      <Title>No pudimos revisar tus llaves</Title>
      <Body>Revisa tu internet e inténtalo de nuevo.</Body>
      <Button
        label={retrying ? 'Reintentando…' : 'Reintentar'}
        disabled={retrying}
        onPress={retry}
      />
      <Button label="Cerrar sesión" variant="link" onPress={() => signOut.mutate()} />
    </Screen>
  );
}
