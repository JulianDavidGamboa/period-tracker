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

/** Lágrima y gota de sudor. */
export const dropPaths = {
  tear: 'M82 72 Q78 79 82 82 Q86 79 82 72 Z',
  sweat: 'M94 38 Q89 46 94 50 Q99 46 94 38 Z',
};

/** Trazos de los accesorios, compartidos por la versión plana y la 3D. */
export const accessoryPaths = {
  bolsaZzz: 'M8 18 H16 L8 26 H16 M20 8 H26 L20 14 H26',
  bolsaLines: 'M84 101 H102 M84 106 H102',
  brillos:
    'M8 44 L10 50 L16 52 L10 54 L8 60 L6 54 L0 52 L6 50 Z M112 50 L113.5 54.5 L118 56 L113.5 57.5 L112 62 L110.5 57.5 L106 56 L110.5 54.5 Z M18 100 L19.5 104.5 L24 106 L19.5 107.5 L18 112 L16.5 107.5 L12 106 L16.5 104.5 Z',
  mantaStitches: 'M32 106 L38 100 M56 110 L62 104 M80 108 L86 102',
  manta: 'M14 92 Q60 106 106 92 Q107 104 98 112 Q60 122 22 112 Q13 104 14 92 Z',
  corazones:
    'M14 30 C8 25 7 22 9 20 C11 18 13 19 14 21 C15 19 17 18 19 20 C21 22 20 25 14 30 Z M106 96 C100 91 99 88 101 86 C103 84 105 85 106 87 C107 85 109 84 111 86 C113 88 112 91 106 96 Z',
};

/** Trazos propios de cada mascota. */
export const kindPaths = {
  lunaHeart:
    'M86 22 C86 17 92 15 94 20 C96 15 102 17 102 22 C102 27 94 32 94 32 C94 32 86 27 86 22 Z',
  fishTail: 'M96 66 L118 44 L116 88 Z',
  fishFin: 'M44 30 Q60 8 80 30 Z',
  beak: 'M54 70 L66 70 L60 76 Z',
  leaves: 'M38 36 L48 22 L56 32 L60 16 L64 32 L72 22 L82 36 Q60 44 38 36 Z',
  seeds: 'M30 60 l0 4 M90 60 l0 4 M36 92 l0 4 M84 92 l0 4 M60 102 l0 4',
};
