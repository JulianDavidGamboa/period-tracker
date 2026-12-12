/** Cuerpo, cara y accesorio de cada mascota. */
/* eslint-disable react/no-unknown-property -- son propiedades de three.js, no del DOM */
import { useEffect, useMemo, type RefObject } from 'react';
import { SphereGeometry, type Group } from 'three';

import {
  accessoryPaths,
  dropPaths,
  faces,
  kindPaths,
  type Accessory,
  type MascotKind,
  type Mood,
} from '@/ui/mascot/data';

import { bodies, surfaceZ, taper, toWorld, type Part } from './body';
import { Ball, Line, Patch, Slab, type Vec3 } from './shapes';

export type Colors = { primary: string; deep: string; ink: string; heart: string };

const WHITE = '#FFFFFF';
const WATER = '#8EC5F2';

/** Punto del dibujo plano llevado a 3D, apoyado sobre el cuerpo. */
const at = (kind: MascotKind, u: number, v: number, lift = 0): Vec3 => {
  const [x, y] = toWorld([u, v]);
  return [x, y, surfaceZ(kind, x, y) + lift];
};

function BodyPart({ kind, part, color }: { kind: MascotKind; part: Part; color: string }) {
  const geometry = useMemo(() => {
    const sphere = new SphereGeometry(1, 40, 40);
    const position = sphere.getAttribute('position');
    for (let i = 0; i < position.count; i++) {
      const narrow = taper(kind, position.getY(i));
      position.setX(i, position.getX(i) * narrow);
      position.setZ(i, position.getZ(i) * narrow);
    }
    sphere.computeVertexNormals();
    return sphere;
  }, [kind]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} position={[part.x, part.y, 0]} scale={[part.rx, part.ry, part.rz]}>
      <meshToonMaterial color={color} />
    </mesh>
  );
}

function Features({ kind, colors }: { kind: MascotKind; colors: Colors }) {
  const { primary, deep, ink } = colors;
  const sides = [-1, 1];

  if (kind === 'luna') return <Slab path={kindPaths.lunaHeart} color={deep} z={0.2} />;
  if (kind === 'gata') {
    return (
      <>
        {sides.map((side) => (
          <group key={side} position={[side * 0.6, 0.82, 0]} rotation={[0, 0, -side * 0.45]}>
            <mesh>
              <coneGeometry args={[0.34, 0.62, 32]} />
              <meshToonMaterial color={primary} />
            </mesh>
            <mesh position={[0, -0.04, 0.17]} scale={[1, 1, 0.45]}>
              <coneGeometry args={[0.19, 0.38, 32]} />
              <meshToonMaterial color={deep} transparent opacity={0.55} />
            </mesh>
          </group>
        ))}
        {sides.map((side) =>
          [0.07, -0.09].map((lift) => (
            <mesh
              key={`${side}-${lift}`}
              position={[side * 1.02, -0.26 + lift, 0.42]}
              rotation={[0, 0, Math.PI / 2 + side * lift]}
            >
              <cylinderGeometry args={[0.014, 0.014, 0.4, 8]} />
              <meshBasicMaterial color={ink} />
            </mesh>
          )),
        )}
      </>
    );
  }
  if (kind === 'perro') {
    return (
      <>
        {sides.map((side) => (
          <group key={side} position={[side * 0.92, 0.12, 0.15]} rotation={[0, 0, side * 0.32]}>
            <Ball at={[0, 0, 0]} scale={[0.26, 0.6, 0.2]} color={deep} />
          </group>
        ))}
        <Ball at={at(kind, 82, 42, -0.09)} scale={[0.22, 0.22, 0.13]} color={deep} opacity={0.3} />
        <Ball at={at(kind, 60, 73, 0.03)} scale={[0.1, 0.075, 0.07]} color={ink} />
      </>
    );
  }
  if (kind === 'pollita') {
    return (
      <>
        {[
          [51, 24],
          [60, 19],
          [69, 24],
        ].map(([u, v]) => (
          <Ball key={u} at={at(kind, u!, v!, -0.3)} scale={0.18} color="#F07A7A" />
        ))}
        {sides.map((side) => (
          <group key={side} position={[side * 0.96, -0.27, 0.1]} rotation={[0, 0, side * 0.35]}>
            <Ball at={[0, 0, 0]} scale={[0.2, 0.38, 0.2]} color={deep} opacity={0.55} />
          </group>
        ))}
        <mesh position={at(kind, 60, 72, 0.05)} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.13, 0.22, 24]} />
          <meshToonMaterial color="#F5A23C" />
        </mesh>
      </>
    );
  }
  if (kind === 'pez') {
    return (
      <>
        <Slab path={kindPaths.fishTail} color={deep} z={-0.1} />
        <Slab path={kindPaths.fishFin} color={deep} z={-0.1} />
        {[
          [14, 34, 4],
          [22, 20, 6],
        ].map(([u, v, r]) => (
          <mesh key={u} position={[...toWorld([u!, v!]), 0.2]}>
            <torusGeometry args={[r! / 44, 0.022, 8, 24]} />
            <meshBasicMaterial color={deep} />
          </mesh>
        ))}
      </>
    );
  }
  if (kind === 'fresa') {
    return (
      <>
        <Slab path={kindPaths.leaves} color="#7CC08E" z={0.42} />
        <Line kind={kind} path={kindPaths.seeds} width={3} color={WHITE} />
      </>
    );
  }
  return null;
}

function Extra({
  kind,
  accessory,
  colors,
}: {
  kind: MascotKind;
  accessory: Accessory;
  colors: Colors;
}) {
  const { deep, ink } = colors;
  if (accessory === 'bolsa') {
    return (
      <>
        <Slab
          path="M82 92 H104 Q108 92 108 100 V106 Q108 114 99 114 H87 Q78 114 78 106 Q78 92 82 92 Z"
          color={deep}
          z={0.72}
        />
        <Slab path="M88 87 H98 V93 H88 Z" color={ink} z={0.72} />
        <Line kind={kind} path={accessoryPaths.bolsaLines} width={2} color={WHITE} z={0.9} />
        <Line kind={kind} path={accessoryPaths.bolsaZzz} width={2.4} color={deep} z={0.3} />
      </>
    );
  }
  if (accessory === 'flor') {
    const [x, y, z] = at(kind, 24, 34, 0.08);
    return (
      <group position={[x, y, z]}>
        {[
          [0, 7],
          [7, 0],
          [0, -7],
          [-7, 0],
        ].map(([dx, dy]) => (
          <Ball
            key={`${dx}-${dy}`}
            at={[dx! / 44, dy! / 44, 0]}
            scale={[0.14, 0.14, 0.08]}
            color={WHITE}
          />
        ))}
        <Ball at={[0, 0, 0.08]} scale={0.11} color={deep} />
      </group>
    );
  }
  if (accessory === 'manta') {
    return (
      <>
        <Slab path={accessoryPaths.manta} color={WHITE} z={0.74} />
        <Line kind={kind} path={accessoryPaths.manta} width={2.5} color={deep} z={0.88} />
        <Line kind={kind} path={accessoryPaths.mantaStitches} width={2} color={deep} z={0.88} />
      </>
    );
  }
  const color = accessory === 'corazones' ? '#F0628F' : deep;
  return <Slab path={accessoryPaths[accessory]} color={color} z={0.35} />;
}

type Props = {
  kind: MascotKind;
  mood: Mood;
  accessory: Accessory | undefined;
  colors: Colors;
  eyes: RefObject<Group | null>;
};

export function Model({ kind, mood, accessory, colors, eyes }: Props) {
  const face = faces[mood];
  const eyeColor = face.heartEyes ? colors.heart : colors.ink;

  return (
    <>
      {bodies[kind].map((part, i) => (
        <BodyPart key={`${kind}-${i}`} kind={kind} part={part} color={colors.primary} />
      ))}
      <Features kind={kind} colors={colors} />

      <Ball
        at={at(kind, 44, 48, -0.01)}
        scale={[0.17, 0.09, 0.03]}
        color={WHITE}
        opacity={0.45}
        flat
      />
      {[36, 84].map((u) => (
        <Patch
          key={u}
          kind={kind}
          path={`M${u - 7} 77 a7 4.5 0 1 0 14 0 a7 4.5 0 1 0 -14 0 Z`}
          color={WHITE}
          opacity={0.55}
          lift={0.03}
        />
      ))}

      {/* La cara se rearma al cambiar de ánimo. */}
      <group key={`${kind}-${mood}`}>
        <group ref={eyes}>
          {face.filledEyes ? (
            <Patch kind={kind} path={face.eyes} color={eyeColor} lift={0.05} />
          ) : (
            <Line kind={kind} path={face.eyes} width={3} color={colors.ink} lift={0.03} />
          )}
          {face.filledEyes && !face.heartEyes && mood !== 'brillo' && (
            <>
              <Ball at={at(kind, 47.5, 63, 0.07)} scale={0.032} color={WHITE} flat />
              <Ball at={at(kind, 75.5, 63, 0.07)} scale={0.032} color={WHITE} flat />
            </>
          )}
        </group>
        {face.brows && (
          <Line kind={kind} path={face.brows} width={2.6} color={colors.ink} lift={0.03} />
        )}
        {face.filledMouth && <Patch kind={kind} path={face.mouth} color={colors.ink} lift={0.05} />}
        <Line kind={kind} path={face.mouth} width={2.6} color={colors.ink} lift={0.03} />
        {face.tear && <Patch kind={kind} path={dropPaths.tear} color={WATER} lift={0.07} />}
        {face.sweat && <Patch kind={kind} path={dropPaths.sweat} color={WATER} lift={0.07} />}
      </group>

      {accessory && (
        <Extra key={`${kind}-${accessory}`} kind={kind} accessory={accessory} colors={colors} />
      )}
    </>
  );
}
