/** Datos de las mascotas, tomados de docs/prototype/Mascota.dc.html. */
export const mascotKinds = ['luna', 'gata', 'perro', 'pollita', 'pez', 'nube', 'fresa'] as const;
export type MascotKind = (typeof mascotKinds)[number];

export const mascotNames: Record<MascotKind, string> = {
  luna: 'Lunita',
  gata: 'Gatita',
  perro: 'Perrito',
  pollita: 'Pollita',
  pez: 'Pececito',
  nube: 'Nubecita',
  fresa: 'Fresita',
};

export type Mood =
  | 'feliz'
  | 'tranquila'
  | 'dormida'
  | 'brillo'
  | 'sensible'
  | 'irritable'
  | 'estresada'
  | 'triste'
  | 'amada';

export type Accessory = 'bolsa' | 'flor' | 'brillos' | 'manta' | 'corazones';

type Face = {
  eyes: string;
  mouth: string;
  brows?: string;
  filledEyes?: boolean;
  filledMouth?: boolean;
  heartEyes?: boolean;
  tear?: boolean;
  sweat?: boolean;
};

const DOTS =
  'M41.5 66 a4.5 5.5 0 1 0 9 0 a4.5 5.5 0 1 0 -9 0 M69.5 66 a4.5 5.5 0 1 0 9 0 a4.5 5.5 0 1 0 -9 0';

export const faces: Record<Mood, Face> = {
  feliz: { eyes: DOTS, filledEyes: true, mouth: 'M53 78 Q60 86 67 78' },
  tranquila: { eyes: 'M40 68 Q46 61 52 68 M68 68 Q74 61 80 68', mouth: 'M55 79 Q60 83 65 79' },
  dormida: { eyes: 'M40 66 Q46 71 52 66 M68 66 Q74 71 80 66', mouth: 'M56 80 Q60 83 64 80' },
  brillo: {
    eyes: 'M46 58 L48 64 L54 66 L48 68 L46 74 L44 68 L38 66 L44 64 Z M74 58 L76 64 L82 66 L76 68 L74 74 L72 68 L66 66 L72 64 Z',
    filledEyes: true,
    mouth: 'M53 77 Q60 88 67 77 Z',
    filledMouth: true,
  },
  sensible: {
    eyes: DOTS,
    filledEyes: true,
    mouth: 'M54 82 Q60 78 66 82',
    brows: 'M40 58 L50 56 M80 58 L70 56',
    tear: true,
  },
  irritable: {
    eyes: DOTS,
    filledEyes: true,
    mouth: 'M54 81 L66 81',
    brows: 'M39 56 L51 60 M81 56 L69 60',
  },
  estresada: {
    eyes: 'M41 61 L50 66 L41 71 M79 61 L70 66 L79 71',
    mouth: 'M51 81 Q54 77 57 81 Q60 85 63 81 Q66 77 69 81',
    sweat: true,
  },
  triste: {
    eyes: DOTS,
    filledEyes: true,
    mouth: 'M53 84 Q60 76 67 84',
    brows: 'M40 57 L51 54 M80 57 L69 54',
    tear: true,
  },
  amada: {
    eyes: 'M46 72 C39 66 38 63 40 61 C42 58 45 59 46 62 C47 59 50 58 52 61 C54 63 53 66 46 72 Z M74 72 C67 66 66 63 68 61 C70 58 73 59 74 62 C75 59 78 58 80 61 C82 63 81 66 74 72 Z',
    filledEyes: true,
    heartEyes: true,
    mouth: 'M53 77 Q60 88 67 77 Z',
    filledMouth: true,
  },
};
