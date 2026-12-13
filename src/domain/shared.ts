/** Lo único que ve la pareja. Los campos privados no tienen cómo entrar aquí. */
import { daysToNextPeriod, dayInfo, type CycleModel, type Phase } from './cycle';
import type { DailyEntry, Symptom } from './entry';

export type SharePrefs = { days: boolean; mood: boolean; symptoms: boolean };

export const SHARE_NOTHING: SharePrefs = { days: false, mood: false, symptoms: false };

export type SharedStatus = {
  /** Día al que corresponde, para saber si quedó viejo. */
  date: string;
  phase: Phase | null;
  cycleDay: number | null;
  daysToPeriod?: number;
  mood?: NonNullable<DailyEntry['mood']>;
  symptoms?: Symptom[];
};

export function sharedStatus(
  model: CycleModel | null,
  entry: DailyEntry | undefined,
  today: string,
  prefs: SharePrefs,
): SharedStatus {
  const info = model ? dayInfo(model, today, today) : null;
  const status: SharedStatus = {
    date: today,
    phase: info?.phase ?? null,
    cycleDay: info?.cycleDay ?? null,
  };
  if (prefs.days && model) status.daysToPeriod = daysToNextPeriod(model, today);
  const todays = entry?.date === today ? entry : undefined;
  if (prefs.mood && todays?.mood) status.mood = todays.mood;
  if (prefs.symptoms && todays) status.symptoms = todays.symptoms;
  return status;
}
