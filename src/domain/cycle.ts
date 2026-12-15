/** Reglas del ciclo y predicción, sin IA. Las fechas son texto AAAA-MM-DD. */
export type Flow = 'manchado' | 'ligero' | 'medio' | 'abundante';
export type Phase = 'menstrual' | 'folicular' | 'ovulacion' | 'lutea';
export type FlowDay = { date: string; flow: Flow };

export type Cycle = {
  start: string;
  periodLength: number;
  /** null en el ciclo en curso. */
  length: number | null;
};

export type CycleModel = {
  cycles: Cycle[];
  /** Días anotados con sangrado. */
  bleeding: Set<string>;
  lastStart: string;
  cycleLength: number;
  periodLength: number;
};

export type DayInfo = {
  cycleDay: number | null;
  phase: Phase | null;
  period: 'registered' | 'predicted' | null;
  fertile: boolean;
  ovulation: boolean;
};

const DEFAULT_CYCLE = 28;
const DEFAULT_PERIOD = 5;
/** Un sangrado tantos días después del anterior es un periodo nuevo. */
const NEW_PERIOD_GAP = 10;
const RECENT = 6;

const DAY = 86_400_000;
const toDay = (date: string) => Date.parse(`${date}T00:00:00Z`) / DAY;

export const daysBetween = (from: string, to: string) => toDay(to) - toDay(from);
export const addDays = (date: string, days: number) =>
  new Date((toDay(date) + days) * DAY).toISOString().slice(0, 10);

const average = (values: number[], fallback: number) =>
  values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : fallback;

export function buildModel(days: FlowDay[]): CycleModel | null {
  // El manchado no cuenta como periodo.
  const bleeding = days
    .filter((day) => day.flow !== 'manchado')
    .map((day) => day.date)
    .sort();

  const periods: { start: string; end: string }[] = [];
  for (const date of bleeding) {
    const current = periods.at(-1);
    if (current && daysBetween(current.end, date) < NEW_PERIOD_GAP) current.end = date;
    else periods.push({ start: date, end: date });
  }
  const last = periods.at(-1);
  if (!last) return null;

  const cycles = periods.map(({ start, end }, i): Cycle => {
    const next = periods[i + 1];
    return {
      start,
      periodLength: daysBetween(start, end) + 1,
      length: next ? daysBetween(start, next.start) : null,
    };
  });

  // Un hueco fuera de 15 a 60 días significa que faltan registros.
  const complete = cycles.filter((c) => c.length !== null && c.length >= 15 && c.length <= 60);
  const recent = complete.slice(-RECENT);

  return {
    cycles,
    bleeding: new Set(bleeding),
    lastStart: last.start,
    cycleLength: average(
      recent.map((c) => c.length!),
      DEFAULT_CYCLE,
    ),
    // El periodo en curso no promedia: todavía no se sabe cuánto va a durar.
    periodLength: average(
      recent.map((c) => c.periodLength),
      DEFAULT_PERIOD,
    ),
  };
}

const ovulationDay = (model: CycleModel) => model.cycleLength - 14;

const isFertile = (model: CycleModel, cycleDay: number) =>
  cycleDay >= ovulationDay(model) - 4 && cycleDay <= ovulationDay(model) + 1;

function phaseOf(model: CycleModel, cycleDay: number, periodLength: number): Phase {
  const ovulation = ovulationDay(model);
  if (cycleDay <= periodLength) return 'menstrual';
  if (cycleDay < ovulation - 1) return 'folicular';
  if (cycleDay <= ovulation + 1) return 'ovulacion';
  return 'lutea';
}

export function dayInfo(model: CycleModel, date: string, today: string): DayInfo {
  const cycle = model.cycles.findLast((c) => c.start <= date);
  if (!cycle) {
    return { cycleDay: null, phase: null, period: null, fertile: false, ovulation: false };
  }

  let cycleDay = daysBetween(cycle.start, date) + 1;
  let periodLength = cycle.periodLength;
  let due = false;

  if (cycle.length === null) {
    // El periodo recién empezado se completa con la duración habitual.
    periodLength = Math.max(periodLength, model.periodLength);
    const nextStart = addDays(cycle.start, model.cycleLength);
    // Si va atrasado, el próximo periodo se espera desde hoy, no en el pasado.
    const expected = nextStart < today ? today : nextStart;
    if (date > today && date >= expected) {
      cycleDay = (daysBetween(expected, date) % model.cycleLength) + 1;
      periodLength = model.periodLength;
    }
    // Hoy no empieza un ciclo sin sangrado anotado: se sigue contando el atraso.
    due = date === today && date >= nextStart;
  }

  const late = cycleDay > model.cycleLength;
  const expectedPeriod = due || (cycleDay <= periodLength && date >= today);
  return {
    cycleDay,
    phase: phaseOf(model, cycleDay, periodLength),
    period: model.bleeding.has(date) ? 'registered' : expectedPeriod ? 'predicted' : null,
    fertile: !late && isFertile(model, cycleDay),
    ovulation: !late && cycleDay === ovulationDay(model),
  };
}

/** Negativo cuando el periodo va atrasado. */
export function daysToNextPeriod(model: CycleModel, today: string): number {
  return daysBetween(today, addDays(model.lastStart, model.cycleLength));
}

/** 0 si la ventana fértil es hoy. */
export function daysToFertile(model: CycleModel, today: string): number {
  for (let ahead = 0; ahead <= model.cycleLength * 2; ahead++) {
    if (dayInfo(model, addDays(today, ahead), today).fertile) return ahead;
  }
  return 0;
}

/** El síntoma más anotado entre dos fechas, incluidas. */
export function topSymptom<T extends string>(
  days: { date: string; symptoms: T[] }[],
  from: string,
  to: string,
): T | null {
  const count = new Map<T, number>();
  for (const day of days) {
    if (day.date < from || day.date > to) continue;
    for (const symptom of day.symptoms) count.set(symptom, (count.get(symptom) ?? 0) + 1);
  }
  return [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}
