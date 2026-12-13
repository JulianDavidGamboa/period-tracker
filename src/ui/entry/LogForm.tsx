import { useState, type ReactNode } from 'react';

import {
  contraceptiveLabels,
  energyLabels,
  flowLabels,
  moodLabels,
  parseDecimal,
  sexLabels,
  symptomLabels,
  type DailyEntry,
  type Symptom,
} from '@/domain/entry';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/theme/useTheme';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Mascot } from '@/ui/mascot';
import { Body, ErrorText } from '@/ui/text';
import { TextField } from '@/ui/TextField';

import { Chips } from './Chips';

type Props = {
  initial: DailyEntry;
  saving: boolean;
  onSave: (entry: DailyEntry) => void;
  /** Se llama con cada cambio, para quitar el aviso de guardado. */
  onEdit: () => void;
};

const flowOptions = {
  manchado: flowLabels.manchado,
  ligero: `${flowLabels.ligero} 💧`,
  medio: `${flowLabels.medio} 💧💧`,
  abundante: `${flowLabels.abundante} 💧💧💧`,
};

const shown = (value: number | undefined) => value?.toString().replace('.', ',') ?? '';

function Section({ title, children }: { title: string; children: ReactNode }) {
  const { fonts } = useTheme();
  return (
    <Card>
      <Body style={{ fontFamily: fonts.bodyHeavy }}>{title}</Body>
      {children}
    </Card>
  );
}

export function LogForm({ initial, saving, onSave, onEdit }: Props) {
  const mascot = useSettings((s) => s.mascot);
  const [entry, updateEntry] = useState(initial);
  const [weight, updateWeight] = useState(() => shown(initial.weight));
  const [temperature, updateTemperature] = useState(() => shown(initial.temperature));
  const [more, setMore] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const setEntry = (change: (current: DailyEntry) => DailyEntry) => {
    onEdit();
    updateEntry(change);
  };
  const setWeight = (text: string) => {
    onEdit();
    updateWeight(text);
  };
  const setTemperature = (text: string) => {
    onEdit();
    updateTemperature(text);
  };

  /** Tocar lo que ya está elegido lo quita. */
  function pick<K extends 'flow' | 'mood' | 'energy' | 'sex' | 'contraceptive'>(
    key: K,
    value: NonNullable<DailyEntry[K]>,
  ) {
    setEntry((current) => ({ ...current, [key]: current[key] === value ? undefined : value }));
  }

  const toggle = (symptom: Symptom) =>
    setEntry((current) => ({
      ...current,
      symptoms: current.symptoms.includes(symptom)
        ? current.symptoms.filter((s) => s !== symptom)
        : [...current.symptoms, symptom],
    }));

  const only = <T,>(value: T | undefined) => (value === undefined ? [] : [value]);

  function save() {
    const kg = parseDecimal(weight, 20, 300);
    const celsius = parseDecimal(temperature, 34, 43);
    if (kg === null) return setError(new Error('Revisa el peso: va en kg, por ejemplo 56,4.'));
    if (celsius === null) {
      return setError(new Error('Revisa la temperatura: va en °C, por ejemplo 36,5.'));
    }
    setError(null);
    onSave({ ...entry, weight: kg, temperature: celsius, notes: entry.notes?.trim() || undefined });
  }

  return (
    <>
      <Section title="Flujo">
        <Chips options={flowOptions} selected={only(entry.flow)} onPress={(v) => pick('flow', v)} />
      </Section>
      <Section title="Síntomas">
        <Chips options={symptomLabels} selected={entry.symptoms} onPress={toggle} />
      </Section>
      <Section title="Ánimo">
        <Chips
          options={moodLabels}
          selected={only(entry.mood)}
          onPress={(v) => pick('mood', v)}
          icon={(mood) => <Mascot kind={mascot} mood={mood} size={44} />}
        />
      </Section>
      <Section title="Energía">
        <Chips
          options={energyLabels}
          selected={only(entry.energy)}
          onPress={(v) => pick('energy', v)}
        />
      </Section>
      <TextField
        label="Peso en kg (opcional)"
        keyboardType="decimal-pad"
        placeholder="—"
        value={weight}
        onChangeText={setWeight}
      />
      <TextField
        label="Notas"
        multiline
        maxLength={500}
        placeholder="Algo que quieras recordar de hoy…"
        value={entry.notes ?? ''}
        onChangeText={(notes) => setEntry((current) => ({ ...current, notes }))}
        style={{ height: 96, paddingTop: 12, textAlignVertical: 'top' }}
      />

      <Button
        label={more ? 'Ocultar más datos' : 'Más datos (opcional)'}
        variant="link"
        onPress={() => setMore(!more)}
      />
      {more && (
        <>
          <TextField
            label="Temperatura basal (°C)"
            keyboardType="decimal-pad"
            placeholder="36,5"
            value={temperature}
            onChangeText={setTemperature}
          />
          <Section title="Relaciones">
            <Chips options={sexLabels} selected={only(entry.sex)} onPress={(v) => pick('sex', v)} />
          </Section>
          <Section title="Anticonceptivo">
            <Chips
              options={contraceptiveLabels}
              selected={only(entry.contraceptive)}
              onPress={(v) => pick('contraceptive', v)}
            />
          </Section>
          <Body>Estos datos son solo tuyos: nunca se comparten con tu pareja.</Body>
        </>
      )}

      <ErrorText error={error} />
      <Button label={saving ? 'Guardando…' : 'Guardar registro'} disabled={saving} onPress={save} />
    </>
  );
}
