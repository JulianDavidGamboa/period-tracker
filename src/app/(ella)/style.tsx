import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useSignOut } from '@/data';
import { useSettings } from '@/store/settings';
import { paletteIds, palettes } from '@/theme';
import { useTheme } from '@/theme/useTheme';
import { Button } from '@/ui/Button';
import { Mascot, mascotKinds, mascotNames } from '@/ui/mascot';
import { Screen } from '@/ui/Screen';
import { Body, ErrorText, Title } from '@/ui/text';

export default function Style() {
  const { paletteId, colors, fonts, fontSize, spacing, radius } = useTheme();
  const setPalette = useSettings((s) => s.setPalette);
  const mascot = useSettings((s) => s.mascot);
  const setMascot = useSettings((s) => s.setMascot);
  const signOut = useSignOut();
  const [toast, setToast] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(false), 1800);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <Screen tabs>
      <Title>Elige tu color</Title>
      <Body>Toda la app cambia contigo.</Body>
      <View style={[styles.grid, { gap: spacing.md }]}>
        {paletteIds.map((id) => {
          const palette = palettes[id];
          const selected = id === paletteId;
          return (
            <Pressable
              key={id}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => {
                setPalette(id);
                setToast(true);
              }}
              style={[
                styles.swatch,
                {
                  backgroundColor: palette.primary,
                  borderRadius: radius.sm,
                  borderColor: selected ? palette.deep : 'transparent',
                },
              ]}
            >
              <Body style={{ fontFamily: fonts.bodyHeavy, color: palette.ink }}>
                {palette.name}
              </Body>
            </Pressable>
          );
        })}
      </View>
      {toast && (
        <Body accessibilityRole="alert" style={{ color: colors.deep }}>
          ¡Nuevo look!
        </Body>
      )}

      <Title>Elige tu mascota</Title>
      <Body>Tu pareja la verá en su app con tu estado de ánimo.</Body>
      <View style={[styles.grid, { gap: spacing.md }]}>
        {mascotKinds.map((kind) => {
          const selected = kind === mascot;
          return (
            <Pressable
              key={kind}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => setMascot(kind)}
              style={[
                styles.pet,
                {
                  backgroundColor: selected ? colors.soft : colors.surface,
                  borderRadius: radius.sm,
                },
              ]}
            >
              <Mascot kind={kind} mood={selected ? 'brillo' : 'feliz'} size={64} />
              <Body style={{ fontSize: fontSize.xs }}>{mascotNames[kind]}</Body>
            </Pressable>
          );
        })}
      </View>

      <Button
        label="Generar una frase nueva"
        variant="outline"
        onPress={() => router.push('/new-phrase')}
      />
      <Button label="Cerrar sesión" variant="link" onPress={() => signOut.mutate()} />
      <ErrorText error={signOut.error} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  swatch: { width: '47%', minHeight: 72, padding: 12, justifyContent: 'flex-end', borderWidth: 3 },
  pet: { width: '30%', alignItems: 'center', padding: 8 },
});
