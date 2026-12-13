/**
 * Cifrado de extremo a extremo. TypeScript puro: sin React Native ni Supabase.
 * Necesita `crypto.getRandomValues`, que en el teléfono pone src/data/webcrypto.
 */
export { unwrapMasterKey, wrapMasterKey, type KdfParams, type KeyBackup } from './backup';
export { dateIndex } from './dateIndex';
export { open, openJson, seal, sealJson } from './envelope';
export { CryptoError, type CryptoErrorCode } from './errors';
export { deriveKeys, generateMasterKey, type DerivedKeys } from './keys';
export { generatePhrase, parsePhrase, PHRASE_LENGTH, plainWord } from './phrase';
export { fingerprint, generateCode, pairKey, verificationDigits } from './pairing';
