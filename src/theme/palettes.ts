/**
 * Las 6 paletas pastel del sistema visual de Luna.
 * Valores tomados del artboard "Sistema" del prototipo de diseño.
 *
 * Cada paleta tiene:
 * - primary: color principal pastel (fondos de acento, mascota, días de periodo)
 * - deep: tono profundo de la misma familia (textos destacados y botones)
 * - soft: tono muy claro (tarjetas, chips, ventana fértil)
 * - bg: fondo casi blanco de la pantalla
 * - ink: texto principal
 * - shadow: el tono profundo al 12 %, para sombras suaves
 */
export type Palette = {
  name: string;
  primary: string;
  deep: string;
  soft: string;
  bg: string;
  ink: string;
  shadow: string;
};

export const palettes = {
  rosa: {
    name: 'Rosa nube',
    primary: '#F59BBE',
    deep: '#B23A68',
    soft: '#FDE4EE',
    bg: '#FFF8FB',
    ink: '#4A2A3A',
    shadow: 'rgba(178, 58, 104, 0.12)',
  },
  lavanda: {
    name: 'Lavanda',
    primary: '#BCA6F2',
    deep: '#6A4CB5',
    soft: '#EEE8FD',
    bg: '#FBF9FF',
    ink: '#33284D',
    shadow: 'rgba(106, 76, 181, 0.12)',
  },
  menta: {
    name: 'Menta',
    primary: '#8EDCC4',
    deep: '#2B7A62',
    soft: '#E2F6EF',
    bg: '#F7FDFA',
    ink: '#1F3D33',
    shadow: 'rgba(43, 122, 98, 0.12)',
  },
  durazno: {
    name: 'Durazno',
    primary: '#FFBC9C',
    deep: '#A34B26',
    soft: '#FFEBE0',
    bg: '#FFFAF6',
    ink: '#4A2E22',
    shadow: 'rgba(163, 75, 38, 0.12)',
  },
  cielo: {
    name: 'Cielo',
    primary: '#9BCBF3',
    deep: '#2C6AA0',
    soft: '#E3F0FC',
    bg: '#F7FBFF',
    ink: '#1F3247',
    shadow: 'rgba(44, 106, 160, 0.12)',
  },
  limon: {
    name: 'Limón',
    primary: '#F3D97E',
    deep: '#7A6100',
    soft: '#FBF3D3',
    bg: '#FFFDF5',
    ink: '#3D3415',
    shadow: 'rgba(122, 97, 0, 0.12)',
  },
} as const satisfies Record<string, Palette>;

export type PaletteId = keyof typeof palettes;

export const DEFAULT_PALETTE: PaletteId = 'rosa';

export const paletteIds = Object.keys(palettes) as PaletteId[];
