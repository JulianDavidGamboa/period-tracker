import { View } from 'react-native';

import { useSettings } from '@/store/settings';

import { Mascot3D } from '@/ui/mascot3d/Mascot3D';
import { Screen } from './Screen';
import { Body, Title } from './text';

/** Contenido provisional de las pantallas que llegan en fases siguientes. */
export function ComingSoon({ title }: { title: string }) {
  const mascot = useSettings((s) => s.mascot);

  return (
    <Screen tabs>
      <Title>{title}</Title>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <Mascot3D kind={mascot} mood="tranquila" size={150} />
        <Body>Muy pronto.</Body>
      </View>
    </Screen>
  );
}
