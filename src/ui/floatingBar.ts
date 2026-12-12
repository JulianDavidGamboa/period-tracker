import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Barra de pestañas flotante: píldora separada de los bordes, sin desenfoque. */
export const floatingBar = { height: 68, side: 16, minBottom: 12 } as const;

export function useFloatingBar() {
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, floatingBar.minBottom);
  /** `space` es lo que el contenido debe dejar libre para no quedar tapado. */
  return { bottom, space: bottom + floatingBar.height };
}
