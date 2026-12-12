import { Pressable, StyleSheet, View } from 'react-native';

import type { Role } from '@/data';
import { useTheme } from '@/theme/useTheme';

import { Mascot, type MascotKind, type Mood } from './mascot';
import { Body } from './text';

const roles: { id: Role; kind: MascotKind; mood: Mood; title: string; description: string }[] = [
  {
    id: 'ella',
    kind: 'gata',
    mood: 'brillo',
    title: 'Llevo mi ciclo',
    description: 'Registra tu periodo, síntomas y ánimo, y comparte lo que quieras.',
  },
  {
    id: 'pareja',
    kind: 'perro',
    mood: 'amada',
    title: 'Acompaño a mi pareja',
    description: 'Recibe tips según su fase y registra tus cuidados para ella.',
  },
];

type Props = { value: Role; onChange: (role: Role) => void };

export function RolePicker({ value, onChange }: Props) {
  const { colors, fonts, fontSize, spacing, radius } = useTheme();

  return (
    <View style={{ gap: spacing.lg }}>
      {roles.map((role) => {
        const selected = role.id === value;
        return (
          <Pressable
            key={role.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(role.id)}
            style={[
              styles.card,
              {
                gap: spacing.lg,
                padding: spacing.lg,
                borderRadius: radius.lg,
                backgroundColor: colors.surface,
                borderColor: selected ? colors.deep : colors.soft,
              },
            ]}
          >
            <Mascot kind={role.kind} mood={role.mood} size={70} />
            <View style={styles.copy}>
              <Body style={{ fontFamily: fonts.title, fontSize: fontSize.lg }}>{role.title}</Body>
              <Body style={{ fontSize: fontSize.sm }}>{role.description}</Body>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', borderWidth: 3 },
  copy: { flex: 1 },
});
