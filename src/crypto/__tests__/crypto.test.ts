import { bytesToHex as hex } from '@noble/hashes/utils.js';
import { wordlist } from '@scure/bip39/wordlists/spanish.js';

import {
  CryptoError,
  dateIndex,
  deriveKeys,
  generateMasterKey,
  generatePhrase,
  openJson,
  parsePhrase,
  sealJson,
  unwrapMasterKey,
  wrapMasterKey,
  type KeyBackup,
} from '..';
import { deriveWrapKey } from '../backup';
import { fromBase64Url, toBase64Url } from '../encoding';

// Vectores calculados con node:crypto, independiente de la librería que usa la app.
// Si uno cambia, los datos ya guardados dejan de poder leerse.
const master = new Uint8Array(32).map((_, i) => i);
const zeroPhrase = [...Array(11).fill('ábaco'), 'abierto'].join(' ');

const flip = (sealed: string, position: number) => {
  const [version, body] = sealed.split('.');
  const bytes = fromBase64Url(body);
  bytes[position] ^= 1;
  return `${version}.${toBase64Url(bytes)}`;
};

const codeOf = async (run: () => unknown) => {
  try {
    await run();
  } catch (error) {
    return error instanceof CryptoError ? error.code : error;
  }
  return 'no error';
};

describe('llaves', () => {
  it('genera llaves maestras de 32 bytes distintas', () => {
    const a = generateMasterKey();
    expect(a).toHaveLength(32);
    expect(hex(a)).not.toBe(hex(generateMasterKey()));
  });

  it('deriva con HKDF las llaves de datos, índice y acuerdo', () => {
    const keys = deriveKeys(master);
    expect(hex(keys.dataKey)).toBe(
      'a9717ad93b83ea6d6616fc22ff0d3f5bdf130887e00e6c568f631f64fb0b80df',
    );
    expect(hex(keys.indexKey)).toBe(
      'd74d5843c8423ee1d0d291489bab6203640590beda1c343bb0bdbc4a35e747d2',
    );
    expect(hex(keys.agreementPrivateKey)).toBe(
      '0a2977f281bdbd29401a7dde14d080693e9266b3ca36cd7c94c5a8732dbf76e0',
    );
    expect(keys.publicKey).toBe('cPbym_rIqsXpEv74cb8yh9JyF-QNLGS3IMoF3qfrz3A');
  });

  it('rechaza una llave maestra de otro tamaño', async () => {
    expect(await codeOf(() => deriveKeys(new Uint8Array(16)))).toBe('bad-data');
  });

  it('oculta la fecha con un HMAC estable', () => {
    const { indexKey } = deriveKeys(master);
    expect(dateIndex(indexKey, '2026-12-12')).toBe('1oGEKp-4mYw2TtoWscFVT8evVcQ77VWxvk8Lh66kVTg');
    expect(dateIndex(indexKey, '2026-12-13')).not.toBe(dateIndex(indexKey, '2026-12-12'));
  });

  it('solo indexa fechas con formato AAAA-MM-DD', async () => {
    const { indexKey } = deriveKeys(master);
    expect(await codeOf(() => dateIndex(indexKey, '12/12/2026'))).toBe('bad-data');
  });
});

describe('cifrado', () => {
  const { dataKey } = deriveKeys(master);
  const value = { note: 'cólicos 🌸', weight: 60 };

  it('descifra lo que cifró y no deja el texto a la vista', () => {
    const sealed = sealJson(dataKey, value, 'entry:user-1');
    expect(sealed.startsWith('v1.')).toBe(true);
    expect(sealed).not.toContain('weight');
    expect(openJson(dataKey, sealed, 'entry:user-1')).toEqual(value);
  });

  it('usa un nonce nuevo cada vez', () => {
    expect(sealJson(dataKey, value, 'entry:user-1')).not.toBe(
      sealJson(dataKey, value, 'entry:user-1'),
    );
  });

  it('falla con otra llave, otro contexto, datos alterados o formato desconocido', async () => {
    const sealed = sealJson(dataKey, value, 'entry:user-1');
    const other = deriveKeys(generateMasterKey()).dataKey;
    const attempts = [
      () => openJson(other, sealed, 'entry:user-1'),
      () => openJson(dataKey, sealed, 'entry:user-2'),
      () => openJson(dataKey, flip(sealed, 0), 'entry:user-1'),
      () => openJson(dataKey, flip(sealed, 30), 'entry:user-1'),
      () => openJson(dataKey, sealed.replace('v1.', 'v2.'), 'entry:user-1'),
      () => openJson(dataKey, 'v1.no es base64', 'entry:user-1'),
      () => openJson(dataKey, 'v1.AAAA', 'entry:user-1'),
    ];
    for (const attempt of attempts) expect(await codeOf(attempt)).toBe('bad-data');
  });
});

describe('frase de recuperación', () => {
  it('tiene 12 palabras de la lista en español', () => {
    const words = generatePhrase();
    expect(words).toHaveLength(12);
    for (const word of words) expect(wordlist).toContain(word);
    expect(parsePhrase(words.join(' '))).toHaveLength(16);
  });

  it('se acepta sin tildes, con mayúsculas y con espacios de más', () => {
    const typed = `  ${zeroPhrase.toUpperCase().replace(/Á/g, 'a').replace(/ /g, '  ')} \n`;
    expect(hex(parsePhrase(typed))).toBe('00'.repeat(16));
    expect(hex(parsePhrase(zeroPhrase))).toBe('00'.repeat(16));
  });

  it('no confunde palabras al quitar tildes', () => {
    const plain = wordlist.map((w) => w.normalize('NFKD').replace(/\p{M}/gu, ''));
    expect(new Set(plain).size).toBe(wordlist.length);
  });

  it('rechaza frases incompletas, con palabras ajenas o mal ordenadas', async () => {
    const wrong = [
      '',
      'ábaco abierto',
      zeroPhrase.replace('abierto', 'zzz'),
      zeroPhrase.replace('abierto', 'ábaco'),
    ];
    for (const text of wrong) expect(await codeOf(() => parsePhrase(text))).toBe('bad-phrase');
  });
});

describe('respaldo de la llave maestra', () => {
  // Argon2id es lento a propósito y bajo Jest tarda varios segundos.
  jest.setTimeout(30_000);

  let backup: KeyBackup;

  beforeAll(async () => {
    backup = await wrapMasterKey(master, zeroPhrase, 'user-1');
  });

  it('usa Argon2id con parámetros guardados junto al respaldo', () => {
    expect(backup.kdf).toMatchObject({ alg: 'argon2id', m: 4096, t: 1, p: 1 });
    expect(fromBase64Url(backup.kdf.salt)).toHaveLength(16);
  });

  it('se abre con la misma frase y la misma cuenta', async () => {
    expect(hex(await unwrapMasterKey(backup, zeroPhrase, 'user-1'))).toBe(hex(master));
  });

  it('no se abre con otra frase ni con otra cuenta', async () => {
    const other = generatePhrase().join(' ');
    expect(await codeOf(() => unwrapMasterKey(backup, other, 'user-1'))).toBe('wrong-phrase');
    expect(await codeOf(() => unwrapMasterKey(backup, zeroPhrase, 'user-2'))).toBe('wrong-phrase');
  });

  it('rechaza parámetros que colgarían el teléfono o son de otro algoritmo', async () => {
    const heavy = { ...backup, kdf: { ...backup.kdf, m: 1_000_000 } };
    const slow = { ...backup, kdf: { ...backup.kdf, t: 100 } };
    const unknown = { ...backup, kdf: { ...backup.kdf, alg: 'md5' } } as unknown as KeyBackup;
    for (const bad of [heavy, slow, unknown]) {
      expect(await codeOf(() => unwrapMasterKey(bad, zeroPhrase, 'user-1'))).toBe('bad-data');
    }
  });

  it('deriva lo mismo que la implementación de referencia de Argon2id', async () => {
    const salt = new Uint8Array(16).fill(7);
    const key = await deriveWrapKey(new Uint8Array(16), {
      v: 1,
      alg: 'argon2id',
      m: 4096,
      t: 1,
      p: 1,
      salt: toBase64Url(salt),
    });
    expect(hex(key)).toBe('bb0b69e5030782376f1778b34e0281614690ea6bb6dc1ae3fcf6a2aba53a244b');
  });
});
