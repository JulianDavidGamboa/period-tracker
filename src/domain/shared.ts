/** Lo único que ve la pareja. Los campos privados no tienen cómo entrar aquí. */
import { mascotKinds, type MascotKind } from '@/ui/mascot/data';

import { daysToNextPeriod, dayInfo, type CycleModel, type Phase } from './cycle';
import { isDate, longDate } from './dates';
import { moodLabels, symptomLabels, type DailyEntry, type Symptom } from './entry';

export type SharePrefs = { days: boolean; mood: boolean; symptoms: boolean };

export const SHARE_NOTHING: SharePrefs = { days: false, mood: false, symptoms: false };

export type SharedStatus = {
  /** Día al que corresponde, para saber si quedó viejo. */
  date: string;
  phase: Phase | null;
  cycleDay: number | null;
  mascot?: MascotKind;
  daysToPeriod?: number;
  mood?: NonNullable<DailyEntry['mood']>;
  /** El último registrado: la cara de la mascota se mantiene de un día al otro. */
  lastMood?: { mood: NonNullable<DailyEntry['mood']>; at: string };
  symptoms?: Symptom[];
};

export function sharedStatus(
  model: CycleModel | null,
  entries: Record<string, DailyEntry>,
  today: string,
  prefs: SharePrefs,
  mascot: MascotKind,
): SharedStatus {
  const info = model ? dayInfo(model, today, today) : null;
  const status: SharedStatus = {
    date: today,
    phase: info?.phase ?? null,
    cycleDay: info?.cycleDay ?? null,
    mascot,
  };
  if (prefs.days && model) status.daysToPeriod = daysToNextPeriod(model, today);
  const todays = entries[today];
  if (prefs.mood && todays?.mood) status.mood = todays.mood;
  if (prefs.symptoms && todays) status.symptoms = todays.symptoms;
  if (prefs.mood) {
    const last = Object.values(entries)
      .filter((e) => e.mood && e.date <= today)
      .sort((a, b) => b.date.localeCompare(a.date))[0];
    if (last?.mood) {
      status.lastMood = { mood: last.mood, at: last.moodAt ?? `${last.date}T00:00:00.000Z` };
    }
  }
  return status;
}

const phaseNames: Phase[] = ['menstrual', 'folicular', 'ovulacion', 'lutea'];

const isMood = (value: unknown): value is NonNullable<DailyEntry['mood']> =>
  typeof value === 'string' && Object.hasOwn(moodLabels, value);

/** Valida lo descifrado: puede venir de otra versión de la app. */
export function parseSharedStatus(value: unknown): SharedStatus | null {
  if (typeof value !== 'object' || value === null) return null;
  const raw = value as Record<string, unknown>;
  if (typeof raw.date !== 'string' || !isDate(raw.date)) return null;

  const status: SharedStatus = {
    date: raw.date,
    phase: phaseNames.find((phase) => phase === raw.phase) ?? null,
    cycleDay: typeof raw.cycleDay === 'number' ? raw.cycleDay : null,
  };
  const mascot = mascotKinds.find((kind) => kind === raw.mascot);
  if (mascot) status.mascot = mascot;
  if (typeof raw.daysToPeriod === 'number') status.daysToPeriod = raw.daysToPeriod;
  if (isMood(raw.mood)) status.mood = raw.mood;
  const last = raw.lastMood as { mood?: unknown; at?: unknown } | undefined;
  if (last && isMood(last.mood) && typeof last.at === 'string') {
    status.lastMood = { mood: last.mood, at: last.at };
  }
  if (Array.isArray(raw.symptoms)) {
    status.symptoms = raw.symptoms.filter(
      (s): s is Symptom => typeof s === 'string' && Object.hasOwn(symptomLabels, s),
    );
  }
  return status;
}

const days = (count: number) => `${count} ${count === 1 ? 'día' : 'días'}`;

function statusLine({ phase, cycleDay, daysToPeriod }: SharedStatus): string | null {
  if (daysToPeriod !== undefined) {
    if (phase === 'menstrual') return cycleDay === null ? null : `Día ${cycleDay} de su periodo`;
    if (daysToPeriod < 0) return `Su periodo está atrasado ${days(-daysToPeriod)}`;
    return daysToPeriod === 0
      ? 'Su periodo llega hoy'
      : `Su periodo llega en ${days(daysToPeriod)}`;
  }
  return cycleDay === null ? null : `Día ${cycleDay} de su ciclo`;
}

export type PartnerView = {
  stale: boolean;
  line: string | null;
  mood?: SharedStatus['mood'];
  symptoms?: Symptom[];
};

/** Lo que muestra el teléfono de la pareja. Lo de otro día no se presenta como de hoy. */
export function partnerView(status: SharedStatus, today: string): PartnerView {
  if (status.date !== today) {
    return { stale: true, line: `Última actualización: ${longDate(status.date)}` };
  }
  return {
    stale: false,
    line: statusLine(status),
    mood: status.mood,
    symptoms: status.symptoms,
  };
}
