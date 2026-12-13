/** El formulario de un día, con su carga y su guardado. */
import { useSaveEntry } from '@/data';
import { Loading } from '@/ui/Loading';
import { Body, ErrorText } from '@/ui/text';
import { useCycle } from '@/ui/useCycle';

import { LogForm } from './LogForm';

export function EntryEditor({ date }: { date: string }) {
  const { userId, query, entries } = useCycle();
  const save = useSaveEntry(userId);

  if (!entries) return <Loading error={query.error} retry={() => void query.refetch()} />;
  const initial = entries[date] ?? { date, symptoms: [] };

  return (
    <>
      <LogForm
        // Si el registro cambia (guardado aquí o en otra pantalla), el formulario se rearma.
        key={JSON.stringify(initial)}
        initial={initial}
        saving={save.isPending}
        onSave={(entry) => save.mutate(entry)}
      />
      <ErrorText error={save.error} />
      {save.isSuccess && save.variables.date === date && (
        <Body accessibilityRole="alert">💗 ¡Registro guardado!</Body>
      )}
    </>
  );
}
