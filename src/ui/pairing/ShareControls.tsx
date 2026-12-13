import { Switch, View } from 'react-native';

import { useSetShare, useSharePrefs } from '@/data';
import { SHARE_NOTHING, type SharePrefs } from '@/domain/shared';
import { useTheme } from '@/theme/useTheme';

import { Card } from '../Card';
import { Body, ErrorText } from '../text';

const options: { key: keyof SharePrefs; label: string; description: string }[] = [
  { key: 'days', label: 'Días para tu periodo', description: 'Cuándo empieza el próximo' },
  { key: 'mood', label: 'Estado de ánimo', description: 'Lo que registres cada día' },
  { key: 'symptoms', label: 'Síntomas', description: 'Cólicos, dolor de cabeza…' },
];

export function ShareControls({ userId, coupleId }: { userId: string; coupleId: string }) {
  const query = useSharePrefs(userId, coupleId);
  const set = useSetShare(userId, coupleId);
  const prefs = query.data ?? SHARE_NOTHING;

  return (
    <Card>
      <Body>Qué puede ver tu pareja</Body>
      <Row label="Fase del ciclo" description="Así recibe recomendaciones" on locked />
      {options.map(({ key, label, description }) => (
        <Row
          key={key}
          label={label}
          description={description}
          on={prefs[key]}
          locked={!query.data || set.isPending}
          onToggle={() => set.mutate({ [key]: !prefs[key] })}
        />
      ))}
      <ErrorText error={set.error ?? query.error} />
    </Card>
  );
}

type RowProps = {
  label: string;
  description: string;
  on: boolean;
  locked?: boolean;
  onToggle?: () => void;
};

function Row({ label, description, on, locked, onToggle }: RowProps) {
  const { colors, fonts, fontSize, spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 52 }}>
      <View style={{ flex: 1 }}>
        <Body style={{ fontFamily: fonts.bodyBold, fontSize: fontSize.sm }}>{label}</Body>
        <Body style={{ fontSize: fontSize.sm, opacity: 0.7 }}>{description}</Body>
      </View>
      <Switch
        accessibilityLabel={label}
        value={on}
        disabled={locked}
        onValueChange={onToggle}
        trackColor={{ true: colors.primary, false: colors.soft }}
        thumbColor={colors.surface}
      />
    </View>
  );
}
