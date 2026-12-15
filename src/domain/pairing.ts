/** Formato del código de vinculación y del QR. */

/** Sin I, L, O, 0 ni 1: se confunden al escribirlos a mano. */
export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const CODE = new RegExp(`^(?:LUNA)?([${CODE_ALPHABET}]{4})$`);
const QR = /^luna:v1:(LUNA-[A-Z2-9]{4}):([A-Za-z0-9_-]{16})$/;

/** null si no es un código. */
export function normalizeCode(text: string): string | null {
  const match = CODE.exec(text.toUpperCase().replace(/[\s-]/g, ''));
  return match ? `LUNA-${match[1]}` : null;
}

export const qrPayload = (code: string, fingerprint: string) => `luna:v1:${code}:${fingerprint}`;

export function parseQr(text: string): { code: string; fingerprint: string } | null {
  const match = QR.exec(text);
  const code = match && normalizeCode(match[1]);
  return match && code ? { code, fingerprint: match[2] } : null;
}
