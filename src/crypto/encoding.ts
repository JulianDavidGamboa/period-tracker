import { base64urlnopad } from '@scure/base';

import { CryptoError } from './errors';

export function toBase64Url(bytes: Uint8Array): string {
  return base64urlnopad.encode(bytes);
}

export function fromBase64Url(text: string): Uint8Array {
  try {
    return base64urlnopad.decode(text);
  } catch {
    throw new CryptoError('bad-data');
  }
}
