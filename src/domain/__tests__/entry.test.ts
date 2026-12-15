import { stampMood, parseDecimal, parseEntry } from '../entry';

describe('parseEntry', () => {
  it('conserva un registro válido', () => {
    const entry = {
      date: '2026-12-12',
      flow: 'medio',
      symptoms: ['colicos', 'antojos'],
      mood: 'feliz',
      energy: 'alta',
      weight: 56.4,
      notes: 'bien',
      temperature: 36.6,
      sex: 'proteccion',
      contraceptive: 'pastilla',
    };
    expect(parseEntry(entry)).toEqual(entry);
  });

  it('descarta lo que no reconoce', () => {
    expect(
      parseEntry({ date: '2026-12-12', flow: 'mucho', symptoms: ['colicos', 'x'], weight: '56' }),
    ).toEqual({ date: '2026-12-12', symptoms: ['colicos'] });
  });

  it('sin fecha no hay registro', () => {
    expect(parseEntry({ flow: 'medio' })).toBeNull();
    expect(parseEntry(null)).toBeNull();
  });
});

describe('parseDecimal', () => {
  it('acepta coma o punto y deja vacío lo vacío', () => {
    expect(parseDecimal('56,4', 20, 300)).toBe(56.4);
    expect(parseDecimal(' 36.6 ', 34, 43)).toBe(36.6);
    expect(parseDecimal('', 20, 300)).toBeUndefined();
  });

  it('rechaza texto y valores imposibles', () => {
    expect(parseDecimal('abc', 20, 300)).toBeNull();
    expect(parseDecimal('5', 20, 300)).toBeNull();
  });
});

test('la hora del ánimo cambia solo cuando cambia el ánimo de hoy', () => {
  const base = { date: '2026-12-10', symptoms: [] };
  const now = '2026-12-10T20:00:00.000Z';
  const stamped = stampMood({ ...base, mood: 'triste' }, undefined, '2026-12-10', now);
  expect(stamped.moodAt).toBe(now);
  // Guardar otra cosa sin tocar el ánimo conserva la hora.
  const later = '2026-12-10T22:00:00.000Z';
  expect(stampMood({ ...stamped, notes: 'x' }, stamped, '2026-12-10', later).moodAt).toBe(now);
  expect(stampMood({ ...stamped, mood: 'feliz' }, stamped, '2026-12-10', later).moodAt).toBe(later);
  expect(
    stampMood({ ...stamped, mood: undefined }, stamped, '2026-12-10', later).moodAt,
  ).toBeUndefined();
  // Completar un día pasado no cuenta como recién registrado.
  expect(
    stampMood({ ...base, mood: 'feliz' }, undefined, '2026-12-11', later).moodAt,
  ).toBeUndefined();
  expect(parseEntry(stamped)?.moodAt).toBe(now);
});
