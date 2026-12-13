import { router } from 'expo-router';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { phases } from '@/content/phases';
import type { DayInfo } from '@/domain/cycle';
import { longDate } from '@/domain/dates';
import {
  energyLabels,
  flowLabels,
  moodLabels,
  symptomLabels,
  type DailyEntry,
} from '@/domain/entry';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/theme/useTheme';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Mascot } from '@/ui/mascot';
import { Body, Title } from '@/ui/text';

type Props = {
  date: string;
  today: string;
  info: DayInfo | null;
  entry: DailyEntry | undefined;
  onClose: () => void;
};

function status(info: DayInfo | null, date: string, today: string): string {
  if (info?.period === 'registered') return 'Periodo registrado';
  if (info?.period === 'predicted') return 'Periodo previsto';
  if (info?.ovulation) return 'Ovulación estimada';
  if (info?.fertile) return 'Día fértil';
  return date === today ? 'Hoy' : 'Día tranquilo';
}

function noEntry(info: DayInfo | null, date: string, today: string): string {
  if (date <= today) return 'No hay registro para este día.';
  const next =
    info?.period === 'predicted'
      ? ' Se espera el periodo.'
      : info?.fertile
        ? ' Será un día fértil.'
        : info?.phase
          ? ` Fase ${phases[info.phase].name.toLowerCase()} prevista.`
          : '';
  return `Este día aún no llega.${next}`;
}

function rows(entry: DailyEntry): [string, string][] {
  const list: [string, string][] = [
    ['Ánimo', entry.mood ? moodLabels[entry.mood] : 'Sin anotar'],
    ['Energía', entry.energy ? energyLabels[entry.energy] : 'Sin anotar'],
    ['Flujo', entry.flow ? flowLabels[entry.flow] : 'Sin flujo'],
    ['Síntomas', entry.symptoms.map((s) => symptomLabels[s]).join(', ') || 'Ninguno'],
  ];
  if (entry.weight) list.push(['Peso', `${String(entry.weight).replace('.', ',')} kg`]);
  if (entry.notes) list.push(['Nota', entry.notes]);
  return list;
}

export function DayModal({ date, today, info, entry, onClose }: Props) {
  const { colors, fonts, spacing } = useTheme();
  const mascot = useSettings((s) => s.mascot);
  const past = date <= today;

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.backdrop, { padding: spacing.xl }]}>
        <Pressable
          accessibilityLabel="Cerrar"
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.text, opacity: 0.4 }]}
          onPress={onClose}
        />
        <Card style={styles.sheet}>
          <ScrollView contentContainerStyle={{ gap: spacing.md }}>
            <Title>{longDate(date)}</Title>
            {info?.phase && (
              <Body>
                Día {info.cycleDay} · {phases[info.phase].name}
              </Body>
            )}
            <Body style={{ fontFamily: fonts.bodyHeavy, color: colors.deep }}>
              {status(info, date, today)}
            </Body>

            {entry ? (
              <>
                {entry.mood && (
                  <View style={styles.face}>
                    <Mascot kind={mascot} mood={entry.mood} size={72} />
                  </View>
                )}
                {rows(entry).map(([label, value]) => (
                  <View key={label} style={[styles.row, { gap: spacing.md }]}>
                    <Body style={{ fontFamily: fonts.bodyHeavy }}>{label}</Body>
                    <Body style={styles.value}>{value}</Body>
                  </View>
                ))}
              </>
            ) : (
              <Body>{noEntry(info, date, today)}</Body>
            )}

            {past && (
              <Button
                label={
                  date === today
                    ? entry
                      ? 'Editar registro de hoy'
                      : 'Registrar hoy'
                    : entry
                      ? 'Editar registro'
                      : 'Agregar registro'
                }
                onPress={() => {
                  onClose();
                  if (date === today) router.push('/log');
                  else router.push({ pathname: '/log-day', params: { date } });
                }}
              />
            )}
            <Button label="Cerrar" variant="link" onPress={onClose} />
          </ScrollView>
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center' },
  sheet: { maxHeight: '90%' },
  face: { alignItems: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  value: { flex: 1, textAlign: 'right' },
});
