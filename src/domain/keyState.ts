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
