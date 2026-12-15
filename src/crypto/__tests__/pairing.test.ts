import { open, seal } from '../envelope';
import { deriveKeys, generateMasterKey } from '../keys';
import { fingerprint, generateCode, pairKey, verificationDigits } from '../pairing';

const ella = deriveKeys(generateMasterKey());
const el = deriveKeys(generateMasterKey());
const otro = deriveKeys(generateMasterKey());
const bytes = (text: string) => new TextEncoder().encode(text);

test('los dos teléfonos llegan a la misma llave de pareja', () => {
  const suya = pairKey(ella, el.publicKey);
  const sealed = seal(suya, bytes('hola'), 'prueba');
  expect(open(pairKey(el, ella.publicKey), sealed, 'prueba')).toEqual(bytes('hola'));
  expect(() => open(pairKey(otro, ella.publicKey), sealed, 'prueba')).toThrow();
});

test('una llave pública mal formada falla', () => {
  expect(() => pairKey(ella, 'corta')).toThrow();
});

test('los seis dígitos coinciden en los dos y cambian con otra llave', () => {
  const digits = verificationDigits(ella.publicKey, el.publicKey);
  expect(digits).toMatch(/^\d{6}$/);
  expect(verificationDigits(el.publicKey, ella.publicKey)).toBe(digits);
  expect(verificationDigits(ella.publicKey, otro.publicKey)).not.toBe(digits);
});

test('la huella identifica una llave', () => {
  expect(fingerprint(ella.publicKey)).toHaveLength(16);
  expect(fingerprint(ella.publicKey)).not.toBe(fingerprint(el.publicKey));
});

test('los códigos usan solo caracteres que no se confunden', () => {
  for (let i = 0; i < 200; i++) {
    expect(generateCode()).toMatch(/^LUNA-[A-HJKMNP-Z2-9]{4}$/);
  }
});
