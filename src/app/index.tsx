import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { isSupabaseConfigured } from '@/data';
import { useSettings } from '@/store/settings';
import { paletteIds, palettes } from '@/theme';
import { useTheme } from '@/theme/useTheme';

/**
 * Pantalla temporal de arranque: confirma que el tema, las fuentes y el
 * estado funcionan. Se reemplaza cuando empiecen las pantallas reales.
 */
export default function Home() {
  const theme = useTheme();
  const setPalette = useSettings((s) => s.setPalette);
  const { colors, fonts, fontSize, spacing, radius } = theme;

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: spacing.lg }}>
        <Text style={{ fontFamily: fonts.title, fontSize: fontSize.xxl, color: colors.text }}>
          Luna
        </Text>
        <Text style={{ fontFamily: fonts.body, fontSize: fontSize.md, color: colors.text }}>
          Proyecto listo. Elige una paleta para probar el tema.
        </Text>

        <View style={[styles.grid, { gap: spacing.md }]}>
          {paletteIds.map((id) => {
            const p = palettes[id];
            const selected = id === theme.paletteId;
            return (
              <Pressable
                key={id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`Paleta ${p.name}`}
                onPress={() => setPalette(id)}
                style={[
                  styles.swatch,
                  {
                    backgroundColor: p.primary,
                    borderRadius: radius.sm,
                    borderColor: selected ? p.deep : 'transparent',
                  },
                ]}
              >
                <Text style={{ fontFamily: fonts.bodyHeavy, color: p.deep }}>{p.name}</Text>
              </Pressable>
            );
          })}
        </View>

        <View
          style={{
            backgroundColor: colors.soft,
            borderRadius: radius.md,
            padding: spacing.lg,
          }}
        >
          <Text style={{ fontFamily: fonts.bodyBold, color: colors.deep }}>
            Supabase: {isSupabaseConfigured ? 'configurado' : 'sin configurar (.env)'}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  swatch: {
    width: '47%',
    minHeight: 72,
    padding: 12,
    justifyContent: 'flex-end',
    borderWidth: 3,
  },
});
