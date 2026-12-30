import { Pressable, View } from 'react-native';

import { useRateCare, type Care } from '@/data';
import { careLabels } from '@/domain/care';
import { useTheme } from '@/theme/useTheme';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Heart } from '@/ui/cares/Heart';
import { Body, ErrorText } from '@/ui/text';
import { useToday } from '@/ui/useToday';

/** "Tu pareja dice que te cuidó": ella confirma y califica. */
export function PendingCares({ cares }: { cares: Care[] }) {
  const { colors, fonts, fontSize, spacing } = useTheme();
  const rate = useRateCare();
  const today = useToday();
  const bold = { fontFamily: fonts.bodyHeavy };

  return (
    <Card style={{ backgroundColor: colors.soft }}>
      <Body style={[bold, { color: colors.deep }]}>Tu pareja dice que te cuidó</Body>
      {cares.map((care) => (
        <Card key={care.id}>
          <Body style={bold}>{careLabels[care.kind]}</Body>
          <Body style={{ fontSize: fontSize.sm }}>¿Qué tal lo hizo?</Body>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.xs }}>
            {[1, 2, 3, 4, 5].map((rating) => (
              <Pressable
                key={rating}
                accessibilityRole="button"
                accessibilityLabel={`${rating} de 5 para ${careLabels[care.kind]}`}
                disabled={rate.isPending}
                onPress={() => rate.mutate({ id: care.id, rating, day: today })}
                style={({ pressed }) => ({
                  width: 44,
                  height: 44,
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: pressed ? 0.5 : 1,
                })}
              >
                <Heart filled={false} size={30} />
              </Pressable>
            ))}
          </View>
          <Button
            label="No fue así"
            variant="link"
            disabled={rate.isPending}
            onPress={() => rate.mutate({ id: care.id, rating: null, day: today })}
          />
        </Card>
      ))}
      <ErrorText error={rate.error} />
      <Body style={{ fontSize: fontSize.sm }}>
        Califica de 1 a 5 corazones. Tu nota cambia la carita de tu mascota en la app de tu pareja.
      </Body>
    </Card>
  );
}
