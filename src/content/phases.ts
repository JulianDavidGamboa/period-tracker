import type { Phase } from '@/domain/cycle';
import type { Accessory, Mood } from '@/ui/mascot/data';

import texts from './phases.json';

/** Texto y cara de la mascota por fase (docs/design.md). */
export const phases: Record<
  Phase,
  {
    name: string;
    mine: string;
    tips: { title: string; text: string }[];
    mood: Mood;
    accessory: Accessory;
  }
> = {
  menstrual: { ...texts.menstrual, mood: 'dormida', accessory: 'bolsa' },
  folicular: { ...texts.folicular, mood: 'feliz', accessory: 'flor' },
  ovulacion: { ...texts.ovulacion, mood: 'brillo', accessory: 'brillos' },
  lutea: { ...texts.lutea, mood: 'feliz', accessory: 'manta' },
};
