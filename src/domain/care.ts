/** Cuidados de la pareja: ella los confirma y su calificación cambia la mascota. */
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

/** Los calificados el último día en que ella calificó. */
export type CareAverage = { average: number; accepted: number; ratedAt: string };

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

/** `moodAt`: cuándo registró ella su último ánimo. Entre ese y la calificación gana el último. */
export function careSummary(
  rated: CareAverage | null,
  anyPending: boolean,
  moodAt?: string,
): CareSummary {
  if (!rated) {
    return {
      hearts: 0,
      message: anyPending
        ? 'Esperando a que ella confirme tus cuidados.'
        : 'Registra lo que hiciste por ella. Cuando lo confirme, su mascota se sentirá mejor.',
    };
  }
  // La cara sale del mismo número que se muestra.
  const rounded = Math.round(rated.average * 10) / 10;
  const hearts = Math.round(rounded);
  const message = `Ella te calificó con ${String(rounded).replace('.', ',')} de 5 en promedio.`;
  if (moodAt && Date.parse(moodAt) > Date.parse(rated.ratedAt)) return { hearts, message };

  const { mood, word } = faces.find((face) => rounded >= face.from)!;
  return {
    hearts,
    message: `${message} Ahora se siente ${word}.`,
    mood,
    ...(rated.accepted >= 2 && { accessory: 'corazones' as const }),
  };
}
