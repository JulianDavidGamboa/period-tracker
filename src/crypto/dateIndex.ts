import { hmac } from '@noble/hashes/hmac.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { utf8ToBytes } from '@noble/hashes/utils.js';

import { toBase64Url } from './encoding';
import { CryptoError } from './errors';

/** Identificador de un día (AAAA-MM-DD) sin revelar la fecha al servidor. */
export function dateIndex(indexKey: Uint8Array, day: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new CryptoError('bad-data');
  return toBase64Url(hmac(sha256, indexKey, utf8ToBytes(day)));
}
