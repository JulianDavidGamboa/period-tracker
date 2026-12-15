/** El registro de un día. Las claves se guardan cifradas; las etiquetas son lo que se ve. */
import type { Flow } from './cycle';
import { isDate } from './dates';

export const flowLabels: Record<Flow, string> = {
  manchado: 'Manchado',
  ligero: 'Ligero',
  medio: 'Medio',
  abundante: 'Abundante',
};

export const symptomLabels = {
  colicos: 'Cólicos',
  cabeza: 'Dolor de cabeza',
  hinchazon: 'Hinchazón',
  senos: 'Senos sensibles',
  acne: 'Acné',
  antojos: 'Antojos',
  cansancio: 'Cansancio',
  nauseas: 'Náuseas',
};

export const moodLabels = {
  feliz: 'Feliz',
  tranquila: 'Tranquila',
  sensible: 'Sensible',
  irritable: 'Irritable',
  estresada: 'Estresada',
  triste: 'Triste',
};

export const energyLabels = { baja: 'Baja', media: 'Media', alta: 'Alta' };

export const sexLabels = {
  no: 'No',
  proteccion: 'Con protección',
  sin: 'Sin protección',
};

export const contraceptiveLabels = {
  ninguno: 'Ninguno',
  pastilla: 'Pastilla tomada',
  olvidada: 'Pastilla olvidada',
  diu: 'DIU o implante',
  otro: 'Otro',
};

export type Symptom = keyof typeof symptomLabels;

export type DailyEntry = {
  date: string;
  flow?: Flow;
  symptoms: Symptom[];
  mood?: keyof typeof moodLabels;
  /** Cuándo registró el ánimo, para saber si es más reciente que una calificación. */
  moodAt?: string;
  energy?: keyof typeof energyLabels;
  weight?: number;
  notes?: string;
  temperature?: number;
  sex?: keyof typeof sexLabels;
  contraceptive?: keyof typeof contraceptiveLabels;
};

const isKey = <T extends object>(labels: T, value: unknown): value is keyof T =>
  typeof value === 'string' && Object.hasOwn(labels, value);

/** Valida lo descifrado: un registro de otra versión no debe romper las pantallas. */
export function parseEntry(value: unknown): DailyEntry | null {
  if (typeof value !== 'object' || value === null) return null;
  const raw = value as Record<string, unknown>;
  if (typeof raw.date !== 'string' || !isDate(raw.date)) return null;

  const symptoms = Array.isArray(raw.symptoms) ? raw.symptoms : [];
  const entry: DailyEntry = {
    date: raw.date,
    symptoms: symptoms.filter((s): s is Symptom => isKey(symptomLabels, s)),
  };
  if (isKey(flowLabels, raw.flow)) entry.flow = raw.flow;
  if (isKey(moodLabels, raw.mood)) entry.mood = raw.mood;
  if (typeof raw.moodAt === 'string') entry.moodAt = raw.moodAt;
  if (isKey(energyLabels, raw.energy)) entry.energy = raw.energy;
  if (isKey(sexLabels, raw.sex)) entry.sex = raw.sex;
  if (isKey(contraceptiveLabels, raw.contraceptive)) entry.contraceptive = raw.contraceptive;
  if (typeof raw.weight === 'number') entry.weight = raw.weight;
  if (typeof raw.temperature === 'number') entry.temperature = raw.temperature;
  if (typeof raw.notes === 'string') entry.notes = raw.notes;
  return entry;
}

/** undefined si está vacío, null si no es un número entre `min` y `max`. */
export function parseDecimal(text: string, min: number, max: number): number | null | undefined {
  const clean = text.trim().replace(',', '.');
  if (!clean) return undefined;
  const value = Number(clean);
  return Number.isFinite(value) && value >= min && value <= max ? value : null;
}

/** La hora solo se renueva al cambiar el ánimo de hoy: completar un día pasado no cuenta. */
export function stampMood(
  entry: DailyEntry,
  previous: DailyEntry | undefined,
  today: string,
  now: string,
): DailyEntry {
  const { moodAt: _, ...rest } = entry;
  if (!entry.mood) return rest;
  const moodAt =
    previous?.mood === entry.mood ? previous.moodAt : entry.date === today ? now : undefined;
  return moodAt ? { ...rest, moodAt } : rest;
}
