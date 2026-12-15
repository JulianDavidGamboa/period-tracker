import { parseDecimal, parseEntry } from '../entry';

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
