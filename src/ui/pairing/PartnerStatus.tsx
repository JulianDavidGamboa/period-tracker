import { View } from 'react-native';

import { phases } from '@/content/phases';
import { moodLabels, symptomLabels } from '@/domain/entry';
import { partnerView, type SharedStatus } from '@/domain/shared';
import { useTheme } from '@/theme/useTheme';
import { Card } from '@/ui/Card';
import { Mascot } from '@/ui/mascot/Mascot';
import { Body, Title } from '@/ui/text';

/** Cómo está ella hoy y cómo acompañarla. */
export function PartnerStatus({ status, today }: { status: SharedStatus; today: string }) {
  const { colors, fonts, fontSize, radius, spacing } = useTheme();
  const view = partnerView(status, today);
  const phase = status.phase ? phases[status.phase] : null;
  const bold = { fontFamily: fonts.bodyHeavy };
  const symptoms = view.symptoms?.map((symptom) => symptomLabels[symptom]).join(', ');

  return (
    <>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        <Mascot
          kind={status.mascot ?? 'gata'}
          mood={view.mood ?? phase?.mood}
          accessory={phase?.accessory}
          size={96}
        />
        <View style={{ flex: 1 }}>
          {phase ? (
            <>
              <Body style={[bold, { color: colors.deep }]}>
                {view.stale ? 'Ella estaba en' : 'Hoy ella está en'}
              </Body>
              <Title>Fase {phase.name}</Title>
            </>
          ) : (
            <Body>Todavía no hay datos de su ciclo.</Body>
          )}
          {view.line && <Body>{view.line}</Body>}
          {view.mood && <Body style={bold}>Su ánimo: {moodLabels[view.mood].toLowerCase()}</Body>}
          {symptoms ? <Body style={bold}>Síntomas: {symptoms}</Body> : null}
        </View>
      </Card>

      {phase && (
        <>
          <Title>Cómo puedes acompañarla</Title>
          {phase.tips.map((tip, index) => (
            <Card key={tip.title} style={{ flexDirection: 'row', gap: spacing.md }}>
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: radius.pill,
                  backgroundColor: colors.soft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Body style={[bold, { color: colors.deep }]}>{index + 1}</Body>
              </View>
              <View style={{ flex: 1 }}>
                <Body style={bold}>{tip.title}</Body>
                <Body>{tip.text}</Body>
              </View>
            </Card>
          ))}
          <Body style={{ fontSize: fontSize.sm }}>
            Contenido orientativo basado en guías generales de salud. No reemplaza la consulta
            médica.
          </Body>
        </>
      )}
    </>
  );
}
