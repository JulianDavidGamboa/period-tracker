import { addMonths, isDate, longDate, monthGrid, monthTitle, shortDate, todayIso } from '../dates';

describe('fechas', () => {
  it('toma el día local', () => {
    expect(todayIso(new Date(2026, 11, 12, 23, 30))).toBe('2026-12-12');
  });

  it('arma el mes con la semana empezando en lunes', () => {
    const grid = monthGrid('2026-12');
    // El 1 de diciembre de 2026 es martes.
    expect(grid.slice(0, 2)).toEqual([null, '2026-12-01']);
    expect(grid.filter(Boolean)).toHaveLength(31);
    expect(grid.length % 7).toBe(0);
  });

  it('pasa de un año a otro', () => {
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-01', -1)).toBe('2025-12');
  });

  it('escribe las fechas en español', () => {
    expect(longDate('2026-12-12')).toBe('Sábado 12 de diciembre');
    expect(shortDate('2026-12-01')).toBe('1 dic');
    expect(monthTitle('2026-12')).toBe('Diciembre 2026');
  });
});

describe('isDate', () => {
  it('solo acepta fechas que existen', () => {
    expect(isDate('2026-12-12')).toBe(true);
    for (const bad of ['2026-00-10', '2026-02-30', '2026-13-01', 'hoy', '2026-1-1']) {
      expect(isDate(bad)).toBe(false);
    }
  });
});
