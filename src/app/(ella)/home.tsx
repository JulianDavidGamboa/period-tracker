import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { phases } from '@/content/phases';
import { dayInfo, daysToFertile, daysToNextPeriod } from '@/domain/cycle';
import { longDate } from '@/domain/dates';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/theme/useTheme';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Loading } from '@/ui/Loading';
import { Mascot3D } from '@/ui/mascot3d/Mascot3D';
import { Screen } from '@/ui/Screen';
import { Body, Title } from '@/ui/text';
import { useCycle } from '@/ui/useCycle';

const RING = 240;
const STROKE = 14;
const R = (RING - STROKE) / 2;
const LENGTH = 2 * Math.PI * R;

const inDays = (days: number) =>
  days === 0 ? 'es hoy' : days === 1 ? 'mañana' : `en ${days} días`;

export default function Home() {
  const { colors, fonts, fontSize, spacing, radius } = useTheme();
  const mascot = useSettings((s) => s.mascot);
  const { query, entries, model, today } = useCycle();

  const info = model ? dayInfo(model, today, today) : null;
  const phase = info?.phase ? phases[info.phase] : null;
  const progress = model && info?.cycleDay ? Math.min(1, info.cycleDay / model.cycleLength) : 0;
  const next = model ? daysToNextPeriod(model, today) : 0;
  const bold = { fontFamily: fonts.bodyHeavy };

  return (
    <Screen tabs>
      <View style={styles.header}>
        <View>
          <Body style={[bold, { color: colors.deep, fontSize: fontSize.sm }]}>LUNA</Body>
          <Title>¡Hola, linda!</Title>
          <Body>{longDate(today)}</Body>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Estilo"
          onPress={() => router.push('/style')}
          style={[styles.round, { backgroundColor: colors.soft, borderRadius: radius.pill }]}
        >
          <Svg width={22} height={22} viewBox="0 0 24 24">
            <Path
              d="M12 3 a9 9 0 1 0 0 18 c3 0 1 -4 3 -5 s6 1 6 -4 c0 -5 -4 -9 -9 -9 Z"
              fill="none"
              stroke={colors.deep}
              strokeWidth={2}
            />
          </Svg>
        </Pressable>
      </View>

      {!entries ? (
        <Loading error={query.error} retry={() => void query.refetch()} />
      ) : (
        <>
          <View style={styles.ring}>
            <Svg width={RING} height={RING} style={StyleSheet.absoluteFill}>
              <Circle
                cx={RING / 2}
                cy={RING / 2}
                r={R}
                fill="none"
                stroke={colors.soft}
                strokeWidth={STROKE}
              />
              {progress > 0 && (
                <Circle
                  cx={RING / 2}
                  cy={RING / 2}
                  r={R}
                  fill="none"
                  stroke={colors.primary}
                  strokeWidth={STROKE}
                  strokeLinecap="round"
                  strokeDasharray={`${progress * LENGTH} ${LENGTH}`}
                  rotation={-90}
                  origin={`${RING / 2}, ${RING / 2}`}
                />
              )}
            </Svg>
            <Mascot3D kind={mascot} mood={phase?.mood} accessory={phase?.accessory} size={170} />
          </View>

          {model && info && phase ? (
            <>
              <View style={styles.center}>
                <Title>Día {info.cycleDay} de tu ciclo</Title>
                <Body style={[bold, { color: colors.deep }]}>Fase {phase.name}</Body>
              </View>
              <View style={{ flexDirection: 'row', gap: spacing.md }}>
                <Card style={styles.half}>
                  <Body>Próximo periodo</Body>
                  <Body style={bold}>
                    {next < 0 ? `atrasado ${-next} ${next === -1 ? 'día' : 'días'}` : inDays(next)}
                  </Body>
                </Card>
                <Card style={styles.half}>
                  <Body>Ventana fértil</Body>
                  <Body style={bold}>{inDays(daysToFertile(model, today))}</Body>
                </Card>
              </View>
              <Card>
                <Body style={bold}>Para ti hoy</Body>
                <Body>{phase.mine}</Body>
              </Card>
              <Button label="Registrar cómo me siento" onPress={() => router.push('/log')} />
            </>
          ) : (
            <>
              <Body style={styles.text}>
                Cuando anotes tu último periodo verás aquí tu ciclo y tu próxima fecha.
              </Body>
              <Button label="Anotar mi último periodo" onPress={() => router.push('/calendar')} />
              <Button
                label="Registrar cómo me siento"
                variant="outline"
                onPress={() => router.push('/log')}
              />
            </>
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  round: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  ring: {
    width: RING,
    height: RING,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: { alignItems: 'center' },
  half: { flex: 1 },
  text: { textAlign: 'center' },
});
