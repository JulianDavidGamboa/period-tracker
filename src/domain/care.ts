/** Cuidados de la pareja: ella los confirma y el promedio de hoy cambia la mascota. */
import type { Accessory, Mood } from '@/ui/mascot/data';

export const careLabels = {
  comida: 'Le preparé algo rico',
  calor: 'Bolsa de agua caliente',
  masaje: 'Masaje',
  escucha: 'La escuché',
  plan: 'Plan tranquilo juntos',
  casa: 'Ayudé en casa',
  detalle: 'Le llevé un detalle',
};

export type CareKind = keyof typeof careLabels;
export type CareStatus = 'pendiente' | 'aceptado' | 'rechazado';

/** Valida lo descifrado: puede venir de otra versión de la app. */
export function parseCare(value: unknown): CareKind | null {
  const care = (value as { care?: unknown } | null)?.care;
  return typeof care === 'string' && Object.hasOwn(careLabels, care) ? (care as CareKind) : null;
}

export type CareAverage = { average: number; accepted: number };

const faces: { from: number; mood: Mood; word: string }[] = [
  { from: 4.5, mood: 'amada', word: 'muy querida' },
  { from: 3.5, mood: 'feliz', word: 'feliz' },
  { from: 2.5, mood: 'tranquila', word: 'tranquila' },
  { from: 1.5, mood: 'sensible', word: 'sensible' },
  { from: 0, mood: 'triste', word: 'triste' },
];

export type CareSummary = {
  hearts: number;
  message: string;
  mood?: Mood;
  accessory?: Accessory;
};

export function careSummary(today: CareAverage | null, anyPending: boolean): CareSummary {
  if (!today) {
    return {
      hearts: 0,
      message: anyPending
        ? 'Esperando a que ella confirme tus cuidados.'
        : 'Registra lo que hiciste por ella. Cuando lo confirme, su mascota se sentirá mejor.',
    };
  }
  // La cara sale del mismo número que se muestra.
  const rounded = Math.round(today.average * 10) / 10;
  const { mood, word } = faces.find((face) => rounded >= face.from)!;
  const shown = String(rounded).replace('.', ',');
  return {
    hearts: Math.round(today.average),
    message: `Ella te calificó con ${shown} de 5 en promedio. Ahora se siente ${word}.`,
    mood,
    ...(today.accepted >= 2 && { accessory: 'corazones' as const }),
  };
}
