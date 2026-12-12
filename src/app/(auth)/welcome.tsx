import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme/useTheme';
import { Button } from '@/ui/Button';
import { Float, Mascot, mascotKinds, type Mood } from '@/ui/mascot';
import { Screen } from '@/ui/Screen';
import { Body, Title } from '@/ui/text';

const moods: Mood[] = ['feliz', 'brillo', 'tranquila', 'amada', 'feliz', 'brillo', 'amada'];

export default function Welcome() {
  const { colors, fontSize, spacing, radius } = useTheme();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIndex((i) => (i + 1) % mascotKinds.length), 2200);
    return () => clearInterval(timer);
  }, []);

  return (
    <Screen>
      <Title style={[styles.center, { color: colors.deep, fontSize: 34 }]}>Luna</Title>
      <View style={[styles.hero, { gap: spacing.lg }]}>
        <View
          style={[styles.circle, { backgroundColor: colors.surface, borderRadius: radius.pill }]}
        >
          <Float>
            <Mascot kind={mascotKinds[index]} mood={moods[index]} size={150} />
          </Float>
        </View>
        <View style={styles.dots}>
          {mascotKinds.map((kind, i) => (
            <View
              key={kind}
              style={[
                styles.dot,
                {
                  width: i === index ? 22 : 8,
                  backgroundColor: i === index ? colors.deep : colors.primary,
                },
              ]}
            />
          ))}
        </View>
        <Title style={styles.center}>Tu ciclo, con cariño</Title>
        <Body style={[styles.center, { fontSize: fontSize.md }]}>
          Registra cómo te sientes, entiende cada fase y deja que tu pareja te acompañe.
        </Body>
      </View>
      <Button label="Crear cuenta" onPress={() => router.push('/role')} />
      <Button label="Ya tengo cuenta" variant="outline" onPress={() => router.push('/login')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 220, height: 220, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { height: 8, borderRadius: 4 },
});
