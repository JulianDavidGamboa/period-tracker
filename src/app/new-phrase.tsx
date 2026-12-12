import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import { readMasterKey, useSession } from '@/data';
import { PhraseSetup } from '@/ui/PhraseSetup';
import { Screen } from '@/ui/Screen';
import { Body } from '@/ui/text';

/** Frase nueva para la misma llave maestra: no se pierde ningún dato. */
export default function NewPhrase() {
  const session = useSession();
  const userId = session.status === 'signedIn' ? session.userId : null;
  const [masterKey, setMasterKey] = useState<Uint8Array | null>(null);

  useEffect(() => {
    if (userId) void readMasterKey(userId).then(setMasterKey);
  }, [userId]);

  return (
    <Screen back>
      {session.status === 'signedIn' && session.role && masterKey ? (
        <>
          <Body>La frase anterior dejará de servir cuando confirmes esta.</Body>
          <PhraseSetup
            userId={session.userId}
            role={session.role}
            masterKey={masterKey}
            replace
            onDone={() => router.back()}
          />
        </>
      ) : null}
    </Screen>
  );
}
