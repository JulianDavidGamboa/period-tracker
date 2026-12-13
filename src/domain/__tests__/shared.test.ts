import { buildModel } from '../cycle';
import type { DailyEntry } from '../entry';
import { sharedStatus, SHARE_NOTHING } from '../shared';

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

test('sin permisos solo salen la fecha, la fase y el día del ciclo', () => {
  expect(sharedStatus(model, entry, '2026-12-10', SHARE_NOTHING)).toEqual({
    date: '2026-12-10',
    phase: 'folicular',
    cycleDay: 10,
  });
});

test('con todo activado nunca salen los campos privados', () => {
  expect(sharedStatus(model, entry, '2026-12-10', all)).toEqual({
    date: '2026-12-10',
    phase: 'folicular',
    cycleDay: 10,
    daysToPeriod: 19,
    mood: 'sensible',
    symptoms: ['colicos'],
  });
});

test('un registro de otro día no se publica', () => {
  const status = sharedStatus(model, entry, '2026-12-11', all);
  expect(status.mood).toBeUndefined();
  expect(status.symptoms).toBeUndefined();
});

test('sin periodos anotados no hay fase ni cuenta de días', () => {
  expect(sharedStatus(null, undefined, '2026-12-10', all)).toEqual({
    date: '2026-12-10',
    phase: null,
    cycleDay: null,
  });
});
