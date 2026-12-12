import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { generatePhrase, plainWord } from '@/crypto';
import { useSaveKeys, type Role } from '@/data';
import { useTheme } from '@/theme/useTheme';

import { Button } from './Button';
import { Body, ErrorText, Title } from './text';
import { TextField } from './TextField';

type Props = {
  userId: string;
  role: Role;
  masterKey: Uint8Array;
  replace: boolean;
  startingOver?: boolean;
  onDone?: () => void;
};

/** Dos posiciones distintas, en orden, para comprobar que anotó la frase. */
function pickPositions(length: number): [number, number] {
  const first = Math.floor(Math.random() * length);
  const second = (first + 1 + Math.floor(Math.random() * (length - 1))) % length;
  return first < second ? [first, second] : [second, first];
}

/** Muestra la frase nueva, pide dos palabras y guarda el respaldo. */
export function PhraseSetup(props: Props) {
  const { userId, role, masterKey, replace, startingOver, onDone } = props;
  const { colors, fonts, spacing, radius } = useTheme();
  const [words] = useState(generatePhrase);
  const [positions] = useState(() => pickPositions(words.length));
  const [answers, setAnswers] = useState(['', '']);
  const [confirming, setConfirming] = useState(false);
  const save = useSaveKeys();

  const correct = positions.every(
    (position, i) => plainWord(answers[i].trim()) === plainWord(words[position]),
  );

  if (!confirming) {
    return (
      <>
        <Title>Tu frase de recuperación</Title>
        <Body>
          Escribe estas palabras en orden en un papel o guárdalas en tu gestor de contraseñas. Si
          pierdes tu teléfono, es la única forma de recuperar tus datos: nosotros no podemos.
        </Body>
        <View style={[styles.grid, { gap: spacing.sm }]}>
          {words.map((word, i) => (
            <View
              key={`${i}-${word}`}
              style={[
                styles.word,
                { backgroundColor: colors.surface, borderRadius: radius.sm, padding: spacing.md },
              ]}
            >
              <Body style={{ fontFamily: fonts.bodyBold }}>
                {i + 1}. {word}
              </Body>
            </View>
          ))}
        </View>
        <Button label="Ya la anoté" onPress={() => setConfirming(true)} />
      </>
    );
  }

  return (
    <>
      <Title>Confirma tu frase</Title>
      <Body>Escribe las dos palabras que te pedimos.</Body>
      {positions.map((position, i) => (
        <TextField
          key={position}
          label={`Palabra ${position + 1}`}
          value={answers[i]}
          onChangeText={(text) => setAnswers(answers.map((a, j) => (j === i ? text : a)))}
          autoCapitalize="none"
          autoCorrect={false}
        />
      ))}
      <Button
        label={save.isPending ? 'Protegiendo tus datos…' : 'Confirmar'}
        disabled={!correct || save.isPending}
        onPress={() =>
          save.mutate(
            { userId, role, masterKey, phrase: words.join(' '), replace, startingOver },
            { onSuccess: onDone },
          )
        }
      />
      {save.isPending && <Body>Puede tardar unos segundos.</Body>}
      <Button
        label="Ver la frase otra vez"
        variant="link"
        disabled={save.isPending}
        onPress={() => setConfirming(false)}
      />
      <ErrorText error={save.error} />
    </>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  word: { width: '48%' },
});
