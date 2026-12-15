import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { concatBytes, randomBytes, utf8ToBytes } from '@noble/hashes/utils.js';

import { fromBase64Url, toBase64Url } from './encoding';
import { CryptoError } from './errors';

/** Formato guardado: "v1." + base64url(nonce de 24 bytes || texto cifrado y etiqueta). */
const VERSION = 'v1.';
const NONCE_LENGTH = 24;
const TAG_LENGTH = 16;

/**
 * `context` dice para qué y para quién es el bloque. Va autenticado, así que el
 * servidor no puede mover un bloque a otra cuenta o a otro uso.
 */
export function seal(key: Uint8Array, plaintext: Uint8Array, context: string): string {
  const nonce = randomBytes(NONCE_LENGTH);
  const cipher = xchacha20poly1305(key, nonce, utf8ToBytes(context));
  return VERSION + toBase64Url(concatBytes(nonce, cipher.encrypt(plaintext)));
}

export function open(key: Uint8Array, sealed: string, context: string): Uint8Array {
  if (!sealed.startsWith(VERSION)) throw new CryptoError('bad-data');
  const bytes = fromBase64Url(sealed.slice(VERSION.length));
  if (bytes.length < NONCE_LENGTH + TAG_LENGTH) throw new CryptoError('bad-data');

  const nonce = bytes.subarray(0, NONCE_LENGTH);
  try {
    return xchacha20poly1305(key, nonce, utf8ToBytes(context)).decrypt(
      bytes.subarray(NONCE_LENGTH),
    );
  } catch {
    throw new CryptoError('bad-data');
  }
}

export function sealJson(key: Uint8Array, value: unknown, context: string): string {
  return seal(key, utf8ToBytes(JSON.stringify(value)), context);
}

export function openJson(key: Uint8Array, sealed: string, context: string): unknown {
  return JSON.parse(fromUtf8(open(key, sealed, context)));
}

/** Sin TextDecoder, que no está garantizado en el motor del teléfono. */
function fromUtf8(bytes: Uint8Array): string {
  let encoded = '';
  for (const byte of bytes) encoded += `%${byte.toString(16).padStart(2, '0')}`;
  return decodeURIComponent(encoded);
}
