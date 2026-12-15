import { buildModel } from '../cycle';
import type { DailyEntry } from '../entry';
import { parseSharedStatus, partnerView, sharedStatus, SHARE_NOTHING } from '../shared';

const model = buildModel([{ date: '2026-12-01', flow: 'medio' }]);
const entry: DailyEntry = {
  date: '2026-12-10',
  symptoms: ['colicos'],
  mood: 'sensible',
  weight: 60,
  temperature: 36.5,
  sex: 'sin',
  contraceptive: 'olvidada',
  notes: 'secreto',
};
const all = { days: true, mood: true, symptoms: true };

test('sin permisos solo salen la fecha, la fase, el día del ciclo y la mascota', () => {
  expect(sharedStatus(model, { [entry.date]: entry }, '2026-12-10', SHARE_NOTHING, 'pez')).toEqual({
    date: '2026-12-10',
    phase: 'folicular',
    cycleDay: 10,
    mascot: 'pez',
  });
});

test('con todo activado nunca salen los campos privados', () => {
  expect(sharedStatus(model, { [entry.date]: entry }, '2026-12-10', all, 'pez')).toEqual({
    date: '2026-12-10',
    phase: 'folicular',
    cycleDay: 10,
    mascot: 'pez',
    daysToPeriod: 19,
    mood: 'sensible',
    lastMood: { mood: 'sensible', at: '2026-12-10T12:00:00.000Z' },
    symptoms: ['colicos'],
  });
});

test('un registro de otro día no se publica', () => {
  const status = sharedStatus(model, { [entry.date]: entry }, '2026-12-11', all, 'pez');
  expect(status.mood).toBeUndefined();
  expect(status.symptoms).toBeUndefined();
});

test('sin periodos anotados no hay fase ni cuenta de días', () => {
  expect(sharedStatus(null, {}, '2026-12-10', all, 'pez')).toEqual({
    date: '2026-12-10',
    phase: null,
    cycleDay: null,
    mascot: 'pez',
  });
});

const published = sharedStatus(model, { [entry.date]: entry }, '2026-12-10', all, 'pez');

test('lo publicado se lee igual y lo desconocido se descarta', () => {
  expect(parseSharedStatus(published)).toEqual(published);
  expect(
    parseSharedStatus({
      ...published,
      mascot: 'dragón',
      mood: 'eufórica',
      symptoms: ['colicos', 'otro'],
      weight: 60,
    }),
  ).toEqual({
    date: '2026-12-10',
    phase: 'folicular',
    cycleDay: 10,
    daysToPeriod: 19,
    lastMood: published.lastMood,
    symptoms: ['colicos'],
  });
  expect(parseSharedStatus({ phase: 'folicular' })).toBeNull();
});

test('la línea dice lo que ella comparte', () => {
  const line = (phase: 'menstrual' | 'lutea', daysToPeriod?: number) =>
    partnerView({ date: '2026-12-10', phase, cycleDay: 3, daysToPeriod }, '2026-12-10').line;
  expect(line('menstrual', 26)).toBe('Día 3 de su periodo');
  expect(line('lutea', 5)).toBe('Su periodo llega en 5 días');
  expect(line('lutea', 1)).toBe('Su periodo llega en 1 día');
  expect(line('lutea', 0)).toBe('Su periodo llega hoy');
  expect(line('lutea', -2)).toBe('Su periodo está atrasado 2 días');
  expect(line('lutea')).toBe('Día 3 de su ciclo');
  expect(line('menstrual')).toBe('Día 3 de su ciclo');
});

test('un estado de otro día no muestra días, ánimo ni síntomas', () => {
  expect(partnerView(published, '2026-12-10')).toEqual({
    stale: false,
    line: 'Su periodo llega en 19 días',
    mood: 'sensible',
    symptoms: ['colicos'],
  });
  expect(partnerView(published, '2026-12-11')).toEqual({
    stale: true,
    line: 'Última actualización: Jueves 10 de diciembre',
  });
});

test('cada permiso solo agrega su campo', () => {
  for (const key of ['days', 'mood', 'symptoms'] as const) {
    const prefs = { ...SHARE_NOTHING, [key]: true };
    const status = sharedStatus(model, { [entry.date]: entry }, '2026-12-10', prefs, 'pez');
    expect('daysToPeriod' in status).toBe(key === 'days');
    expect('mood' in status).toBe(key === 'mood');
    expect('symptoms' in status).toBe(key === 'symptoms');
  }
});

test('sin día del ciclo no se escribe "null"', () => {
  const status = { date: '2026-12-10', phase: 'menstrual' as const, cycleDay: null };
  expect(partnerView({ ...status, daysToPeriod: 26 }, '2026-12-10').line).toBeNull();
});

test('el último ánimo registrado se arrastra a los días siguientes', () => {
  const entries: Record<string, DailyEntry> = {
    '2026-12-09': { date: '2026-12-09', symptoms: [], mood: 'feliz' },
    '2026-12-10': { ...entry, moodAt: '2026-12-10T20:00:00.000Z' },
    '2026-12-11': { date: '2026-12-11', symptoms: [] },
    '2026-12-20': { date: '2026-12-20', symptoms: [], mood: 'triste' },
  };
  const status = sharedStatus(model, entries, '2026-12-12', all, 'pez');
  expect(status.mood).toBeUndefined();
  expect(status.lastMood).toEqual({ mood: 'sensible', at: '2026-12-10T20:00:00.000Z' });
  expect(parseSharedStatus(status)?.lastMood).toEqual(status.lastMood);
  expect(sharedStatus(model, entries, '2026-12-12', SHARE_NOTHING, 'pez').lastMood).toBeUndefined();
});
