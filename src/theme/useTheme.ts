import { useMemo } from 'react';

import { useSettings } from '@/store/settings';

import { buildTheme } from './index';

/** Tema activo según la paleta elegida en ajustes. */
export function useTheme() {
  const paletteId = useSettings((s) => s.paletteId);
  return useMemo(() => buildTheme(paletteId), [paletteId]);
}
