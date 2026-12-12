import { x25519 } from '@noble/curves/ed25519.js';
import { hkdf } from '@noble/hashes/hkdf.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { randomBytes, utf8ToBytes } from '@noble/hashes/utils.js';

import { toBase64Url } from './encoding';
import { CryptoError } from './errors';

const KEY_LENGTH = 32;

export type DerivedKeys = {
  /** Cifra los registros diarios y el perfil. */
  dataKey: Uint8Array;
  /** Calcula el identificador opaco de cada fecha. */
  indexKey: Uint8Array;
  /** Mitad privada del par X25519 para la llave de pareja. */
  agreementPrivateKey: Uint8Array;
  /** Mitad pública, en base64url. Es lo único que sale del teléfono. */
  publicKey: string;
};

export function generateMasterKey(): Uint8Array {
  return randomBytes(KEY_LENGTH);
}

export function deriveKeys(masterKey: Uint8Array): DerivedKeys {
  if (masterKey.length !== KEY_LENGTH) throw new CryptoError('bad-data');

  // Las etiquetas son parte del formato: cambiarlas deja los datos ilegibles.
  const derive = (label: string) =>
    hkdf(sha256, masterKey, undefined, utf8ToBytes(`luna/v1/${label}`), KEY_LENGTH);
  const agreementPrivateKey = derive('x25519');

  return {
    dataKey: derive('data'),
    indexKey: derive('index'),
    agreementPrivateKey,
    publicKey: toBase64Url(x25519.getPublicKey(agreementPrivateKey)),
  };
}
