import { View } from 'react-native';

import { useSettings } from '@/store/settings';

import { Float, Mascot } from './mascot';
import { Screen } from './Screen';
import { Body, Title } from './text';

/** Contenido provisional de las pantallas que llegan en fases siguientes. */
export function ComingSoon({ title }: { title: string }) {
  const mascot = useSettings((s) => s.mascot);

  return (
    <Screen tabs>
      <Title>{title}</Title>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <Float>
          <Mascot kind={mascot} mood="tranquila" size={150} />
        </Float>
        <Body>Muy pronto.</Body>
      </View>
    </Screen>
  );
}
