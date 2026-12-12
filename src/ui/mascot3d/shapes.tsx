/** Convierte los trazos planos de las mascotas en piezas 3D. */
/* eslint-disable react/no-unknown-property -- son propiedades de three.js, no del DOM */
import { useEffect, useMemo } from 'react';
import {
  BufferGeometry,
  CurvePath,
  DoubleSide,
  ExtrudeGeometry,
  LineCurve3,
  Shape,
  ShapeGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three';

import type { MascotKind } from '@/ui/mascot/data';

import { surfaceZ, toWorld } from './body';
import { parsePath, type Point, type Stroke } from './svgPath';

export type Vec3 = [number, number, number];

export function Ball(props: {
  at: Vec3;
  scale: Vec3 | number;
  color: string;
  opacity?: number;
  flat?: boolean;
}) {
  const { at, scale, color, opacity = 1, flat } = props;
  const material = { color, opacity, transparent: opacity < 1 };
  return (
    <mesh position={at} scale={scale}>
      <sphereGeometry args={[1, 32, 32]} />
      {flat ? <meshBasicMaterial {...material} /> : <meshToonMaterial {...material} />}
    </mesh>
  );
}

/** Los trazos con `lift` se apoyan sobre el cuerpo; con `z`, quedan a esa profundidad. */
type Placement = { kind: MascotKind; lift?: number; z?: number };

const depth = ({ kind, lift = 0.02, z }: Placement, x: number, y: number) =>
  z ?? surfaceZ(kind, x, y) + lift;

function useDisposed<T extends BufferGeometry>(geometries: T[]): T[] {
  useEffect(() => () => geometries.forEach((geometry) => geometry.dispose()), [geometries]);
  return geometries;
}

/** Parte los segmentos largos para que sigan la curva del cuerpo. */
function trace(stroke: Stroke, place: Placement): Vector3[] {
  const corners = stroke.points.map(toWorld);
  if (stroke.closed) corners.push(corners[0]!);
  const points: Point[] = [corners[0]!];
  for (let i = 1; i < corners.length; i++) {
    const [ax, ay] = corners[i - 1]!;
    const [bx, by] = corners[i]!;
    // Un tramo de largo cero (cerrar donde ya se estaba) dejaría el tubo sin dirección.
    const length = Math.hypot(bx - ax, by - ay);
    if (length < 1e-6) continue;
    const steps = Math.ceil(length / 0.05);
    for (let s = 1; s <= steps; s++) {
      points.push([ax + ((bx - ax) * s) / steps, ay + ((by - ay) * s) / steps]);
    }
  }
  return points.map(([x, y]) => new Vector3(x, y, depth(place, x, y)));
}

type LineProps = Placement & { path: string; width: number; color: string };

/** Trazo redondeado de `width` unidades del dibujo plano. */
export function Line({ path, width, color, kind, lift, z }: LineProps) {
  const radius = width / 88;
  const lines = useMemo(
    () => parsePath(path).map((stroke) => trace(stroke, { kind, lift, z })),
    [path, kind, lift, z],
  );
  const tubes = useDisposed(
    useMemo(
      () =>
        lines.map((points) => {
          const curve = new CurvePath<Vector3>();
          for (let i = 1; i < points.length; i++) {
            curve.add(new LineCurve3(points[i - 1]!, points[i]!));
          }
          return new TubeGeometry(curve, points.length * 2, radius, 8);
        }),
      [lines, radius],
    ),
  );

  return tubes.map((tube, i) => (
    <group key={i}>
      <mesh geometry={tube}>
        <meshBasicMaterial color={color} />
      </mesh>
      {[lines[i]![0]!, lines[i]!.at(-1)!].map((end, e) => (
        <Ball key={e} at={[end.x, end.y, end.z]} scale={radius} color={color} flat />
      ))}
    </group>
  ));
}

const toShape = (stroke: Stroke) =>
  new Shape(stroke.points.map((point) => new Vector2(...toWorld(point))));

type FillProps = Placement & { path: string; color: string; opacity?: number };

/** Relleno plano: apoyado sobre el cuerpo, como ojos y bocas. */
export function Patch({ path, color, opacity = 1, kind, lift, z }: FillProps) {
  const patches = useDisposed(
    useMemo(
      () =>
        parsePath(path).map((stroke) => {
          const geometry = new ShapeGeometry(toShape(stroke));
          const position = geometry.getAttribute('position');
          for (let i = 0; i < position.count; i++) {
            position.setZ(i, depth({ kind, lift, z }, position.getX(i), position.getY(i)));
          }
          return geometry;
        }),
      [path, kind, lift, z],
    ),
  );

  return patches.map((geometry, i) => (
    <mesh key={i} geometry={geometry}>
      <meshBasicMaterial color={color} side={DoubleSide} transparent opacity={opacity} />
    </mesh>
  ));
}

/** Figura con volumen propio: colas, hojas y accesorios. */
export function Slab({ path, color, z }: { path: string; color: string; z: number }) {
  const slabs = useDisposed(
    useMemo(
      () =>
        parsePath(path).map(
          (stroke) =>
            new ExtrudeGeometry(toShape(stroke), {
              depth: 0.08,
              bevelSize: 0.03,
              bevelThickness: 0.04,
              bevelSegments: 4,
            }),
        ),
      [path],
    ),
  );

  return slabs.map((geometry, i) => (
    <mesh key={i} geometry={geometry} position={[0, 0, z]}>
      <meshToonMaterial color={color} />
    </mesh>
  ));
}
