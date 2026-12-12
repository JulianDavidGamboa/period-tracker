import { generateMnemonic, mnemonicToEntropy } from '@scure/bip39';
import { wordlist } from '@scure/bip39/wordlists/spanish.js';

import { CryptoError } from './errors';

export const PHRASE_LENGTH = 12;

/** Minúsculas y sin tildes, para comparar lo que la persona escribe. */
export function plainWord(word: string): string {
  return word
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const canonical = new Map(wordlist.map((word) => [plainWord(word), word]));

export function generatePhrase(): string[] {
  return generateMnemonic(wordlist, 128).split(' ');
}

/** Devuelve los 16 bytes de la frase; falla si está incompleta o mal escrita. */
export function parsePhrase(text: string): Uint8Array {
  const words = text.trim().split(/\s+/);
  if (words.length !== PHRASE_LENGTH) throw new CryptoError('bad-phrase');
  try {
    const known = words.map((word) => canonical.get(plainWord(word)) ?? word);
    return mnemonicToEntropy(known.join(' '), wordlist);
  } catch {
    throw new CryptoError('bad-phrase');
  }
}
