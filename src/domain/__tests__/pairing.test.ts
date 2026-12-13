import { normalizeCode, parseQr, qrPayload } from '../pairing';

test('acepta el código con o sin prefijo, en minúsculas y con espacios', () => {
  expect(normalizeCode(' luna-7k3p ')).toBe('LUNA-7K3P');
  expect(normalizeCode('7k3p')).toBe('LUNA-7K3P');
  expect(normalizeCode('LUNA 7K3P')).toBe('LUNA-7K3P');
});

test('rechaza códigos incompletos o con letras que no se usan', () => {
  expect(normalizeCode('LUNA-7K3')).toBeNull();
  expect(normalizeCode('LUNA-7K3O')).toBeNull();
  expect(normalizeCode('')).toBeNull();
});

test('el QR lleva el código y la huella', () => {
  const huella = 'a'.repeat(16);
  expect(parseQr(qrPayload('LUNA-7K3P', huella))).toEqual({
    code: 'LUNA-7K3P',
    fingerprint: huella,
  });
});

test('un QR ajeno no sirve', () => {
  expect(parseQr('https://example.com')).toBeNull();
  expect(parseQr('luna:v1:LUNA-7K3P')).toBeNull();
  expect(parseQr('luna:v1:LUNA-7K3P:corta')).toBeNull();
});
