/** Volumen de cada mascota, en unidades 3D. El lienzo plano mide 120 y el cuerpo, radio 44. */
import type { MascotKind } from '@/ui/mascot/data';

import type { Point } from './svgPath';

export type Part = { x: number; y: number; rx: number; ry: number; rz: number };

export const toWorld = ([u, v]: Point): Point => [(u - 60) / 44, (66 - v) / 44];

const ball: Part = { x: 0, y: 0, rx: 1, ry: 1, rz: 0.96 };

export const bodies: Record<MascotKind, Part[]> = {
  luna: [ball],
  gata: [ball],
  perro: [ball],
  pollita: [ball],
  pez: [{ x: -0.05, y: 0, rx: 1.09, ry: 0.91, rz: 0.85 }],
  nube: [
    { x: -0.59, y: -0.18, rx: 0.55, ry: 0.55, rz: 0.5 },
    { x: 0.59, y: -0.18, rx: 0.55, ry: 0.55, rz: 0.5 },
    { x: 0, y: 0.27, rx: 0.73, ry: 0.73, rz: 0.7 },
    { x: 0, y: -0.22, rx: 0.75, ry: 0.52, rz: 0.68 },
  ],
  fresa: [{ x: 0, y: -0.1, rx: 1, ry: 0.98, rz: 0.92 }],
};

/** La fresa se angosta hacia abajo. `ny` es la altura dentro del cuerpo, de -1 a 1. */
export const taper = (kind: MascotKind, ny: number) =>
  kind === 'fresa' && ny < 0 ? 1 - 0.4 * ny * ny : 1;

/** Profundidad de la superficie del cuerpo en un punto de frente; fuera de él, `outside`. */
export function surfaceZ(kind: MascotKind, x: number, y: number, outside = 0.3): number {
  let z = -Infinity;
  for (const part of bodies[kind]) {
    const ny = (y - part.y) / part.ry;
    const narrow = taper(kind, ny);
    const nx = (x - part.x) / (part.rx * narrow);
    const rest = 1 - nx * nx - ny * ny;
    if (rest > 0) z = Math.max(z, part.rz * narrow * Math.sqrt(rest));
  }
  return z === -Infinity ? outside : z;
}
