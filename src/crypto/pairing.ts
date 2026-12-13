import { x25519 } from '@noble/curves/ed25519.js';
import { hkdf } from '@noble/hashes/hkdf.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { randomBytes, utf8ToBytes } from '@noble/hashes/utils.js';

import { CODE_ALPHABET } from '@/domain/pairing';

import { fromBase64Url, toBase64Url } from './encoding';
import { CryptoError } from './errors';
import type { DerivedKeys } from './keys';

/** Los dos teléfonos ordenan igual las llaves, sin importar quién pregunta. */
const both = (a: string, b: string) => [a, b].sort().join('.');

/** Llave común de la pareja. Cambiar la etiqueta deja ilegible lo ya compartido. */
export function pairKey(mine: DerivedKeys, theirPublicKey: string): Uint8Array {
  let shared: Uint8Array;
  try {
    shared = x25519.getSharedSecret(mine.agreementPrivateKey, fromBase64Url(theirPublicKey));
  } catch {
    throw new CryptoError('bad-data');
  }
  const salt = utf8ToBytes(both(mine.publicKey, theirPublicKey));
  return hkdf(sha256, shared, salt, utf8ToBytes('luna/v1/pareja'), 32);
}

/** Seis dígitos que deben verse iguales en los dos teléfonos. */
export function verificationDigits(a: string, b: string): string {
  const hash = sha256(utf8ToBytes(`luna/v1/verificacion:${both(a, b)}`));
  const value = new DataView(hash.buffer, hash.byteOffset).getUint32(0);
  return (value % 1_000_000).toString().padStart(6, '0');
}

export const fingerprint = (publicKey: string) =>
  toBase64Url(sha256(utf8ToBytes(publicKey))).slice(0, 16);

export function generateCode(): string {
  // Se descartan los bytes altos para que todas las letras salgan por igual.
  const limit = 256 - (256 % CODE_ALPHABET.length);
  let code = '';
  while (code.length < 4) {
    for (const byte of randomBytes(8)) {
      if (byte < limit && code.length < 4) code += CODE_ALPHABET[byte % CODE_ALPHABET.length];
    }
  }
  return `LUNA-${code}`;
}
