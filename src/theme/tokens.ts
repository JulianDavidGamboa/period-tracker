/**
 * Tokens de diseño que no dependen de la paleta elegida.
 */

/** Texto principal (marrón ciruela del prototipo). */
export const ink = {
  text: '#4A2A3A',
  surface: '#FFFFFF',
  shadow: 'rgba(74, 42, 58, 0.08)',
} as const;

/** Familias cargadas en el layout raíz con @expo-google-fonts. */
export const fonts = {
  /** Títulos y números. */
  title: 'Quicksand_700Bold',
  titleSemi: 'Quicksand_600SemiBold',
  /** Texto y botones. */
  body: 'Nunito_400Regular',
  bodySemi: 'Nunito_600SemiBold',
  bodyBold: 'Nunito_700Bold',
  bodyHeavy: 'Nunito_800ExtraBold',
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 28,
  xxl: 40,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

/** Esquinas de 22 a 32 px; botones tipo píldora. */
export const radius = {
  sm: 22,
  md: 26,
  lg: 32,
  pill: 999,
} as const;
