import { useState } from 'react';

import { generateMasterKey } from '@/crypto';
import { useIsSavingKeys, useSession, useSignOut } from '@/data';
import { Button } from '@/ui/Button';
import { PhraseSetup } from '@/ui/PhraseSetup';
import { Screen } from '@/ui/Screen';

export default function KeySetup() {
  const session = useSession();
  const signOut = useSignOut();
  const saving = useIsSavingKeys();
  const [masterKey] = useState(generateMasterKey);

  if (session.status !== 'signedIn' || !session.role) return null;

  return (
    <Screen>
      <PhraseSetup
        userId={session.userId}
        role={session.role}
        masterKey={masterKey}
        replace={false}
      />
      <Button
        label="Cerrar sesión"
        variant="link"
        disabled={saving}
        onPress={() => signOut.mutate()}
      />
    </Screen>
  );
}
