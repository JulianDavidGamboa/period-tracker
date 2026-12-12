import { DEFAULT_PALETTE, palettes, type Palette, type PaletteId } from './palettes';
import { fontSize, fonts, ink, radius, spacing } from './tokens';

export * from './palettes';
export * from './tokens';

export type Theme = {
  paletteId: PaletteId;
  colors: Palette & typeof ink;
  fonts: typeof fonts;
  fontSize: typeof fontSize;
  spacing: typeof spacing;
  radius: typeof radius;
};

export function buildTheme(paletteId: PaletteId = DEFAULT_PALETTE): Theme {
  return {
    paletteId,
    colors: { ...palettes[paletteId], ...ink },
    fonts,
    fontSize,
    spacing,
    radius,
  };
}
