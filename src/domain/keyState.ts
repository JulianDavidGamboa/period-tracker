/** `missing`: crear la frase. `locked`: escribirla. `ready`: la app puede cifrar. */
export type KeyState = 'missing' | 'locked' | 'ready';

type Input = {
  localPublicKey: string | null;
  serverPublicKey: string | null;
  hasBackup: boolean;
};

export function keyState({ localPublicKey, serverPublicKey, hasBackup }: Input): KeyState {
  if (!hasBackup) return 'missing';
  return localPublicKey !== null && localPublicKey === serverPublicKey ? 'ready' : 'locked';
}

/**
 * La llave del teléfono solo se guarda después de verificarla o de crear su
 * respaldo, así que sin conexión se puede abrir con ella. Se revisa al volver.
 */
export function offlineKeyState(localPublicKey: string | null): KeyState | null {
  return localPublicKey === null ? null : 'ready';
}
