import { ActivityIndicator } from 'react-native';

import { useTheme } from '@/theme/useTheme';

import { Button } from './Button';
import { ErrorText } from './text';

/** Mientras cargan los registros, o si no se pudieron traer. */
export function Loading({ error, retry }: { error: Error | null; retry: () => void }) {
  const { colors } = useTheme();
  if (!error) return <ActivityIndicator color={colors.deep} />;
  return (
    <>
      <ErrorText error={error} />
      <Button label="Reintentar" variant="outline" onPress={retry} />
    </>
  );
}
