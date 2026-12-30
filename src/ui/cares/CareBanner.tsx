import { router, usePathname } from 'expo-router';
import { Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/useTheme';
import { Body } from '@/ui/text';

/** Aviso arriba cuando hay cuidados pendientes y ella está en otra pestaña. */
export function CareBanner({ count }: { count: number }) {
  const { colors, fonts, radius, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  if (count === 0 || pathname === '/partner') return null;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.navigate('/partner')}
      style={{
        position: 'absolute',
        top: insets.top + spacing.sm,
        left: spacing.lg,
        right: spacing.lg,
        padding: spacing.md,
        borderRadius: radius.pill,
        backgroundColor: colors.deep,
        alignItems: 'center',
        boxShadow: `0 8px 24px ${colors.shadow}`,
      }}
    >
      <Body style={{ fontFamily: fonts.bodyHeavy, color: colors.surface }}>
        {count === 1 ? 'Tu pareja registró un cuidado' : `Tu pareja registró ${count} cuidados`}
      </Body>
    </Pressable>
  );
}
