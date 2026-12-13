import { Text } from 'react-native';

import { useTheme } from '@/theme/useTheme';

/** Un código para leer en voz alta o comparar entre los dos teléfonos. */
export function Digits({ children }: { children: string }) {
  const { colors, fonts, fontSize } = useTheme();
  return (
    <Text
      selectable
      style={{
        fontFamily: fonts.title,
        fontSize: fontSize.xl,
        letterSpacing: 4,
        textAlign: 'center',
        color: colors.deep,
      }}
    >
      {children}
    </Text>
  );
}
