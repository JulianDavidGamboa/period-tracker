import { saveOutcome } from '../saveOutcome';

describe('saveOutcome', () => {
  it('da por guardado si el servidor ya tiene el respaldo que enviamos', () => {
    expect(saveOutcome('v1.nuevo', { read: true, wrappedKey: 'v1.nuevo' })).toBe('saved');
  });

  it('da por no guardado si el servidor tiene otro respaldo o ninguno', () => {
    expect(saveOutcome('v1.nuevo', { read: true, wrappedKey: 'v1.viejo' })).toBe('not-saved');
    expect(saveOutcome('v1.nuevo', { read: true, wrappedKey: null })).toBe('not-saved');
  });

  it('no afirma nada si tampoco se puede leer el servidor', () => {
    expect(saveOutcome('v1.nuevo', { read: false })).toBe('unknown');
  });
});
