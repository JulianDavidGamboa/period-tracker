import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { SHARE_NOTHING, type SharePrefs } from '@/domain/shared';
import { DEFAULT_PALETTE, type PaletteId } from '@/theme';
import type { MascotKind } from '@/ui/mascot/data';

/**
 * Preferencias locales de la app (estado de UI, no datos de salud).
 * Los datos del ciclo NO van aquí: irán cifrados vía src/data.
 */
type SettingsState = {
  paletteId: PaletteId;
  setPalette: (id: PaletteId) => void;
  mascot: MascotKind;
  setMascot: (mascot: MascotKind) => void;
  /** Rol elegido antes de iniciar sesión; se guarda en la cuenta al entrar. */
  pendingRole: 'ella' | 'pareja' | null;
  setPendingRole: (role: 'ella' | 'pareja' | null) => void;
  /** Lo que ella comparte, atado al vínculo: uno nuevo empieza con todo apagado. */
  sharing: { coupleId: string; prefs: SharePrefs } | null;
  toggleShare: (coupleId: string, key: keyof SharePrefs) => void;
};

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      paletteId: DEFAULT_PALETTE,
      setPalette: (paletteId) => set({ paletteId }),
      mascot: 'gata',
      setMascot: (mascot) => set({ mascot }),
      pendingRole: null,
      setPendingRole: (pendingRole) => set({ pendingRole }),
      sharing: null,
      toggleShare: (coupleId, key) =>
        set(({ sharing }) => {
          const prefs = sharing?.coupleId === coupleId ? sharing.prefs : SHARE_NOTHING;
          return { sharing: { coupleId, prefs: { ...prefs, [key]: !prefs[key] } } };
        }),
    }),
    {
      name: 'luna-settings',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
