import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { DEFAULT_PALETTE, type PaletteId } from '@/theme';

/**
 * Preferencias locales de la app (estado de UI, no datos de salud).
 * Los datos del ciclo NO van aquí: irán cifrados vía src/data.
 */
type SettingsState = {
  paletteId: PaletteId;
  setPalette: (id: PaletteId) => void;
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      paletteId: DEFAULT_PALETTE,
      setPalette: (paletteId) => set({ paletteId }),
    }),
    {
      name: 'luna-settings',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
