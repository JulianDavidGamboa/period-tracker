import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { exchangeGoogleCode, useSession } from '@/data';
import { useTheme } from '@/theme/useTheme';
import { Button } from '@/ui/Button';
import { Screen } from '@/ui/Screen';
import { ErrorText } from '@/ui/text';

/** Destino del deep link de Google. También cubre que Android haya cerrado la app. */
export default function AuthCallback() {
  const { code } = useLocalSearchParams<{ code?: string }>();
  const { colors } = useTheme();
  const session = useSession();
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (code) exchangeGoogleCode(code).catch(setError);
  }, [code]);

  if (!code || session.status === 'signedIn') return <Redirect href="/" />;

  return (
    <Screen>
      {error ? (
        <>
          <ErrorText error={error} />
          <Button label="Volver" onPress={() => router.replace('/')} />
        </>
      ) : (
        <ActivityIndicator color={colors.deep} />
      )}
    </Screen>
  );
}
