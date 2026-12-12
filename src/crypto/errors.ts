export type CryptoErrorCode = 'bad-phrase' | 'wrong-phrase' | 'bad-data';

/** Errores del módulo de cifrado. Nunca llevan llaves, frases ni datos en el mensaje. */
export class CryptoError extends Error {
  constructor(readonly code: CryptoErrorCode) {
    super(code);
    this.name = 'CryptoError';
  }
}
