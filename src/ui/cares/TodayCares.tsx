import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { useSendCares, type Care, type Couple } from '@/data';
import { careLabels, type CareKind, type CareSummary } from '@/domain/care';
import { useTheme } from '@/theme/useTheme';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Heart } from '@/ui/cares/Heart';
import { Body, ErrorText } from '@/ui/text';

const statusText = (care: Care) =>
  care.status === 'pendiente'
    ? 'Por confirmar'
    : care.status === 'rechazado'
      ? 'No confirmado'
      : `Calificado ${care.rating}/5`;

type Props = {
  userId: string;
  couple: Couple;
  today: string;
  cares: Care[];
  summary: CareSummary;
  error: Error | null;
};

/** "Mimos de hoy": él registra y ve qué confirmó ella. */
export function TodayCares({ userId, couple, today, cares, summary, error }: Props) {
  const { colors, fonts, fontSize, radius, spacing } = useTheme();
  const send = useSendCares(userId, couple);
  const [selected, setSelected] = useState<CareKind[]>([]);
  const bold = { fontFamily: fonts.bodyHeavy };

  const toggle = (kind: CareKind) =>
    setSelected((now) =>
      now.includes(kind) ? now.filter((other) => other !== kind) : [...now, kind],
    );

  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Body style={bold}>Mimos de hoy</Body>
        <View
          accessible
          accessibilityLabel={`${summary.hearts} de 5 corazones`}
          style={{ flexDirection: 'row', gap: spacing.xs }}
        >
          {[1, 2, 3, 4, 5].map((heart) => (
            <Heart key={heart} filled={heart <= summary.hearts} size={20} />
          ))}
        </View>
      </View>
      <Body>{summary.message}</Body>
      <Body style={bold}>¿Qué hiciste por ella hoy?</Body>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {(Object.keys(careLabels) as CareKind[]).map((kind) => {
          const on = selected.includes(kind);
          return (
            <Pressable
              key={kind}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => toggle(kind)}
              style={{
                minHeight: 40,
                justifyContent: 'center',
                paddingHorizontal: spacing.md,
                borderRadius: radius.pill,
                borderWidth: 2,
                borderColor: on ? colors.primary : colors.soft,
                backgroundColor: on ? colors.soft : colors.surface,
              }}
            >
              <Body style={{ fontFamily: fonts.bodyBold, fontSize: fontSize.sm }}>
                {careLabels[kind]}
              </Body>
            </Pressable>
          );
        })}
      </View>
      <Button
        label="Enviar para que ella confirme"
        disabled={selected.length === 0 || send.isPending}
        onPress={() =>
          send.mutate({ day: today, kinds: selected }, { onSuccess: () => setSelected([]) })
        }
      />
      <ErrorText error={send.error ?? error} />
      {cares.map((care) => (
        <View
          key={care.id}
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            gap: spacing.sm,
            paddingTop: spacing.sm,
            borderTopWidth: 1,
            borderTopColor: colors.soft,
          }}
        >
          <Body style={{ flex: 1, fontSize: fontSize.sm }}>{careLabels[care.kind]}</Body>
          <Body style={[bold, { color: colors.deep, fontSize: fontSize.sm }]}>
            {statusText(care)}
          </Body>
        </View>
      ))}
    </Card>
  );
}
