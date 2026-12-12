import { keyState, offlineKeyState } from '../keyState';

describe('keyState', () => {
  it('abre la app si la llave del teléfono es la de la cuenta', () => {
    expect(keyState({ localPublicKey: 'a', serverPublicKey: 'a', hasBackup: true })).toBe('ready');
  });

  it('pide la frase en un teléfono nuevo', () => {
    expect(keyState({ localPublicKey: null, serverPublicKey: 'a', hasBackup: true })).toBe(
      'locked',
    );
  });

  it('pide la frase si las llaves se renovaron desde otro teléfono', () => {
    expect(keyState({ localPublicKey: 'a', serverPublicKey: 'b', hasBackup: true })).toBe('locked');
  });

  it('pide la frase si quedó el respaldo sin perfil', () => {
    expect(keyState({ localPublicKey: null, serverPublicKey: null, hasBackup: true })).toBe(
      'locked',
    );
  });

  it('crea la frase cuando la cuenta no tiene respaldo', () => {
    for (const localPublicKey of [null, 'a']) {
      expect(keyState({ localPublicKey, serverPublicKey: null, hasBackup: false })).toBe('missing');
    }
  });
});

describe('offlineKeyState', () => {
  it('abre con la llave del teléfono si no se puede preguntar al servidor', () => {
    expect(offlineKeyState('a')).toBe('ready');
  });

  it('no decide nada sin llave en el teléfono', () => {
    expect(offlineKeyState(null)).toBeNull();
  });
});
