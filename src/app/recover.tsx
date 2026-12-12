import { useState } from 'react';

import { generateMasterKey } from '@/crypto';
import { useIsSavingKeys, useRecoverKeys, useSession, useSignOut } from '@/data';
import { Button } from '@/ui/Button';
import { PhraseSetup } from '@/ui/PhraseSetup';
import { Screen } from '@/ui/Screen';
import { Body, ErrorText, Title } from '@/ui/text';
import { TextField } from '@/ui/TextField';

export default function Recover() {
  const session = useSession();
  const signOut = useSignOut();
  const recover = useRecoverKeys();
  const saving = useIsSavingKeys();
  const [phrase, setPhrase] = useState('');
  const [step, setStep] = useState<'phrase' | 'warning' | 'startOver'>('phrase');
  const [newMasterKey] = useState(generateMasterKey);

  if (session.status !== 'signedIn' || !session.role) return null;
  const { userId, role } = session;

  if (step === 'startOver') {
    return (
      <Screen>
        <PhraseSetup userId={userId} role={role} masterKey={newMasterKey} replace startingOver />
        <Button
          label="Cancelar"
          variant="link"
          disabled={saving}
          onPress={() => setStep('phrase')}
        />
      </Screen>
    );
  }

  if (step === 'warning') {
    return (
      <Screen>
        <Title>¿Empezar de cero?</Title>
        <Body>
          Sin tu frase, lo que ya registraste queda ilegible para siempre. Tu cuenta sigue, con una
          frase nueva.
        </Body>
        <Button label="Volver a intentar con mi frase" onPress={() => setStep('phrase')} />
        <Button
          label="Sí, empezar de cero"
          variant="outline"
          onPress={() => setStep('startOver')}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <Title>Recupera tus datos</Title>
      <Body>Escribe tus 12 palabras en orden, separadas por espacios.</Body>
      <TextField
        label="Frase de recuperación"
        value={phrase}
        onChangeText={setPhrase}
        multiline
        autoCapitalize="none"
        autoCorrect={false}
        style={{ height: 120, textAlignVertical: 'top', paddingTop: 12 }}
      />
      <Button
        label={recover.isPending ? 'Abriendo tus datos…' : 'Recuperar'}
        disabled={recover.isPending || !phrase.trim()}
        onPress={() => recover.mutate({ userId, role, phrase })}
      />
      {recover.isPending && <Body>Puede tardar unos segundos.</Body>}
      <ErrorText error={recover.error} />
      <Button label="No tengo mi frase" variant="link" onPress={() => setStep('warning')} />
      <Button label="Cerrar sesión" variant="link" onPress={() => signOut.mutate()} />
    </Screen>
  );
}
