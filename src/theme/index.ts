import { DEFAULT_PALETTE, palettes, type Palette, type PaletteId } from './palettes';
import { fontSize, fonts, neutrals, radius, spacing } from './tokens';

export * from './palettes';
export * from './tokens';

export type Theme = {
  paletteId: PaletteId;
  colors: Palette & typeof neutrals & { text: string };
  fonts: typeof fonts;
  fontSize: typeof fontSize;
  spacing: typeof spacing;
  radius: typeof radius;
};

export function buildTheme(paletteId: PaletteId = DEFAULT_PALETTE): Theme {
  return {
    paletteId,
    colors: { ...palettes[paletteId], ...neutrals, text: palettes[paletteId].ink },
    fonts,
    fontSize,
    spacing,
    radius,
  };
}
