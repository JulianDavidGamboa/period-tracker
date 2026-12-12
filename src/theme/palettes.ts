/**
 * Las 6 paletas pastel del sistema visual de Luna.
 * Valores tomados del artboard "Sistema" del prototipo de diseño.
 *
 * Cada paleta tiene:
 * - primary: color principal pastel (fondos de acento, mascota, días de periodo)
 * - deep: tono profundo de la misma familia (textos destacados y botones)
 * - soft: tono muy claro (tarjetas, chips, ventana fértil)
 * - bg: fondo casi blanco de la pantalla
 */
export type Palette = {
  name: string;
  primary: string;
  deep: string;
  soft: string;
  bg: string;
};

export const palettes = {
  rosa: { name: 'Rosa nube', primary: '#F59BBE', deep: '#B23A68', soft: '#FDE4EE', bg: '#FFF8FB' },
  lavanda: { name: 'Lavanda', primary: '#BCA6F2', deep: '#6A4CB5', soft: '#EEE8FD', bg: '#FBF9FF' },
  menta: { name: 'Menta', primary: '#8EDCC4', deep: '#2B7A62', soft: '#E2F6EF', bg: '#F7FDFA' },
  durazno: { name: 'Durazno', primary: '#FFBC9C', deep: '#A34B26', soft: '#FFEBE0', bg: '#FFFAF6' },
  cielo: { name: 'Cielo', primary: '#9BCBF3', deep: '#2C6AA0', soft: '#E3F0FC', bg: '#F7FBFF' },
  limon: { name: 'Limón', primary: '#F3D97E', deep: '#7A6100', soft: '#FBF3D3', bg: '#FFFDF5' },
} as const satisfies Record<string, Palette>;

export type PaletteId = keyof typeof palettes;

export const DEFAULT_PALETTE: PaletteId = 'rosa';

export const paletteIds = Object.keys(palettes) as PaletteId[];
