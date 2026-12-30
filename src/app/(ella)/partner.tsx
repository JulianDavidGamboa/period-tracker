import { useMutationState } from '@tanstack/react-query';

import { publishKey, useConfirmPartner, useCouple, useSession, useUnlink } from '@/data';
import { useTheme } from '@/theme/useTheme';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { PendingCares } from '@/ui/cares/PendingCares';
import { usePendingCares } from '@/ui/cares/usePendingCares';
import { Loading } from '@/ui/Loading';
import { confirmUnlink } from '@/ui/pairing/confirmUnlink';
import { Digits } from '@/ui/pairing/Digits';
import { Invite } from '@/ui/pairing/Invite';
import { ShareControls } from '@/ui/pairing/ShareControls';
import { Screen } from '@/ui/Screen';
import { Body, ErrorText, Title } from '@/ui/text';

export default function Partner() {
  const { colors } = useTheme();
  const session = useSession();
  const userId = session.status === 'signedIn' ? session.userId : null;
  // Sin vínculo se pregunta seguido, para que aparezca apenas él escanee.
  const couple = useCouple(userId, 5_000);
  const confirm = useConfirmPartner(userId);
  const unlink = useUnlink(userId);
  const publishErrors = useMutationState({
    filters: { mutationKey: publishKey },
    select: (mutation) => mutation.state.error,
  });
  const pending = usePendingCares();
  const linked = couple.data;

  return (
    <Screen tabs>
      <Title>Pareja</Title>
      {linked === undefined && <Loading error={couple.error} retry={() => void couple.refetch()} />}
      {linked === null && userId && (
        <>
          <ErrorText error={couple.error} />
          <Invite userId={userId} />
        </>
      )}
      {linked && !linked.confirmed && (
        <Card>
          <Body>Mira el teléfono de tu pareja: debe mostrar estos mismos seis dígitos.</Body>
          <Digits>{linked.digits}</Digits>
          <Body>Hasta que confirmes, no se comparte nada.</Body>
          <Button
            label="Coinciden"
            disabled={confirm.isPending}
            onPress={() => confirm.mutate(linked)}
          />
          <Button
            label="No coinciden"
            variant="outline"
            disabled={unlink.isPending}
            onPress={() => unlink.mutate(linked.id)}
          />
          <ErrorText error={confirm.error} />
        </Card>
      )}
      {linked?.confirmed && (
        <>
          {pending.cares.length > 0 && <PendingCares cares={pending.cares} />}
          <ErrorText error={pending.error} />
          <Card style={{ alignItems: 'center' }}>
            <Body style={{ color: colors.deep }}>Vinculada con tu pareja</Body>
          </Card>
          <ShareControls userId={userId!} coupleId={linked.id} />
          <ErrorText error={publishErrors.at(-1) ?? null} />
          <Button
            label="Desvincular"
            variant="link"
            disabled={unlink.isPending}
            onPress={() => confirmUnlink(() => unlink.mutate(linked.id))}
          />
        </>
      )}
      <ErrorText error={unlink.error} />
    </Screen>
  );
}
