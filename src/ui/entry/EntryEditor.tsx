/** El formulario de un día, con su carga y su guardado. */
import { Keyboard, View } from 'react-native';

import { useSaveEntry } from '@/data';
import { useTheme } from '@/theme/useTheme';
import { Loading } from '@/ui/Loading';
import { Body, ErrorText } from '@/ui/text';
import { useCycle } from '@/ui/useCycle';

import { LogForm } from './LogForm';

export function EntryEditor({ date }: { date: string }) {
  const { userId, query, entries } = useCycle();
  const save = useSaveEntry(userId);
  const { spacing } = useTheme();

  if (!entries) return <Loading error={query.error} retry={() => void query.refetch()} />;
  const initial = entries[date] ?? { date, symptoms: [] };

  return (
    <>
      <View
        // No se escribe mientras se guarda: al terminar, el formulario se rearma.
        pointerEvents={save.isPending ? 'none' : 'auto'}
        style={{ gap: spacing.lg }}
      >
        <LogForm
          // Si el registro cambia (guardado aquí o en otra pantalla), el formulario se rearma.
          key={JSON.stringify(initial)}
          initial={initial}
          saving={save.isPending}
          onSave={(entry) => {
            // Sin teclado no se puede seguir escribiendo en un campo ya enfocado.
            Keyboard.dismiss();
            save.mutate(entry);
          }}
          // Al seguir editando, el aviso de guardado deja de ser cierto.
          onEdit={() => save.isSuccess && save.reset()}
        />
      </View>
      <ErrorText error={save.error} />
      {save.isSuccess && save.variables.date === date && (
        <Body accessibilityRole="alert">💗💗💗 ¡Registro guardado!</Body>
      )}
    </>
  );
}
