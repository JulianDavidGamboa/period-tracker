/** La mascota grande, en 3D. Toda la geometría se genera, sin archivos de modelo. */
/* eslint-disable react/no-unknown-property -- son propiedades de three.js, no del DOM */
import { Canvas, useFrame } from '@react-three/fiber/native';
import { useIsFocused } from 'expo-router';
import { useRef, useState } from 'react';
import { PanResponder, View } from 'react-native';
import type { Group } from 'three';

import { useTheme } from '@/theme/useTheme';
import { faces, mascotNames, type Accessory, type MascotKind, type Mood } from '@/ui/mascot/data';
import { Mascot } from '@/ui/mascot/Mascot';

import { Model, type Colors } from './Model';

type Props = { kind: MascotKind; mood?: Mood; accessory?: Accessory; size?: number };

/** Estado de los gestos. Se lee en cada cuadro sin volver a renderizar. */
type Gesture = { turn: number; tappedAt: number };

function Scene(props: {
  kind: MascotKind;
  mood: Mood;
  accessory: Accessory | undefined;
  colors: Colors;
  gesture: Gesture;
}) {
  const { kind, mood, accessory, colors, gesture } = props;
  const body = useRef<Group>(null);
  const eyes = useRef<Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!body.current || !eyes.current) return;

    // Rebote corto al tocarla.
    const since = (Date.now() - gesture.tappedAt) / 1000;
    const hop = since < 0.6 ? Math.sin((since / 0.6) * Math.PI) : 0;
    const breath = Math.sin(t * 2) * 0.018;

    body.current.position.y = -0.136 + Math.sin(t * 1.9) * 0.06 + hop * 0.3;
    body.current.scale.set(1 - breath / 2 - hop * 0.04, 1 + breath + hop * 0.06, 1);
    body.current.rotation.y +=
      (gesture.turn + Math.sin(t * 0.7) * 0.12 - body.current.rotation.y) * 0.1;

    // Parpadea cada 4 s si tiene los ojos abiertos.
    eyes.current.scale.y = faces[mood].filledEyes && t % 4 > 3.85 ? 0.12 : 1;
  });

  return (
    <group ref={body}>
      <Model kind={kind} mood={mood} accessory={accessory} colors={colors} eyes={eyes} />
    </group>
  );
}

export function Mascot3D({ kind, mood = 'feliz', accessory, size = 150 }: Props) {
  const { colors } = useTheme();
  // Solo la pantalla visible mantiene un lienzo 3D; las demás muestran la versión plana.
  const focused = useIsFocused();
  const [gesture] = useState<Gesture>(() => ({ turn: 0, tappedAt: 0 }));
  // Arrastrar la gira; un toque sin arrastre la hace saltar.
  const [responder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_event, state) => {
        gesture.turn = Math.max(-1.2, Math.min(1.2, state.dx / 90));
      },
      onPanResponderRelease: (_event, state) => {
        if (Math.abs(state.dx) < 8 && Math.abs(state.dy) < 8) gesture.tappedAt = Date.now();
        gesture.turn = 0;
      },
      onPanResponderTerminate: () => {
        gesture.turn = 0;
      },
    }),
  );

  if (!focused) return <Mascot kind={kind} mood={mood} accessory={accessory} size={size} />;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${mascotNames[kind]}, ánimo ${mood}`}
      style={{ width: size, height: size }}
      {...responder.panHandlers}
    >
      <View style={{ flex: 1 }} pointerEvents="none">
        {/* flat: sin mapeo de tonos, para que los pasteles salgan como en el tema. */}
        <Canvas flat camera={{ position: [0, 0, 4.9], fov: 35 }}>
          <ambientLight intensity={2.1} />
          <directionalLight position={[2, 3, 4]} intensity={1.4} />
          <Scene kind={kind} mood={mood} accessory={accessory} colors={colors} gesture={gesture} />
        </Canvas>
      </View>
    </View>
  );
}
