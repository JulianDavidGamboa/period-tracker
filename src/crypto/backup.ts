import { argon2idAsync } from '@noble/hashes/argon2.js';
import { randomBytes } from '@noble/hashes/utils.js';

import { fromBase64Url, toBase64Url } from './encoding';
import { open, seal } from './envelope';
import { CryptoError } from './errors';
import { parsePhrase } from './phrase';

export type KdfParams = {
  v: 1;
  alg: 'argon2id';
  /** Memoria en KiB. */
  m: number;
  t: number;
  p: number;
  salt: string;
};

/** Lo que se guarda en `user_keys`. No sirve de nada sin la frase. */
export type KeyBackup = { wrappedKey: string; kdf: KdfParams };

// La frase ya tiene 128 bits de azar, así que el derivador no necesita ser pesado.
// Corre en JavaScript dentro del teléfono.
const DEFAULTS = { m: 4096, t: 1, p: 1 };
const SALT_LENGTH = 16;

const context = (userId: string) => `luna/v1/key-wrap:${userId}`;

export async function deriveWrapKey(entropy: Uint8Array, kdf: KdfParams): Promise<Uint8Array> {
  // Los parámetros vienen del servidor: se limitan para que no cuelguen el teléfono.
  const inRange = (value: number, min: number, max: number) =>
    Number.isInteger(value) && value >= min && value <= max;
  if (kdf.v !== 1 || kdf.alg !== 'argon2id' || kdf.p !== 1) throw new CryptoError('bad-data');
  if (!inRange(kdf.m, 8, 65536) || !inRange(kdf.t, 1, 4)) throw new CryptoError('bad-data');
  const salt = fromBase64Url(kdf.salt);
  if (salt.length !== SALT_LENGTH) throw new CryptoError('bad-data');

  return argon2idAsync(entropy, salt, { m: kdf.m, t: kdf.t, p: kdf.p, dkLen: 32 });
}

export async function wrapMasterKey(
  masterKey: Uint8Array,
  phrase: string,
  userId: string,
): Promise<KeyBackup> {
  const salt = toBase64Url(randomBytes(SALT_LENGTH));
  const kdf: KdfParams = { v: 1, alg: 'argon2id', ...DEFAULTS, salt };
  const wrapKey = await deriveWrapKey(parsePhrase(phrase), kdf);
  return { kdf, wrappedKey: seal(wrapKey, masterKey, context(userId)) };
}

export async function unwrapMasterKey(
  backup: KeyBackup,
  phrase: string,
  userId: string,
): Promise<Uint8Array> {
  const wrapKey = await deriveWrapKey(parsePhrase(phrase), backup.kdf);
  try {
    return open(wrapKey, backup.wrappedKey, context(userId));
  } catch {
    throw new CryptoError('wrong-phrase');
  }
}
