import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from '@expo-google-fonts/nunito';
import { Quicksand_600SemiBold, Quicksand_700Bold } from '@expo-google-fonts/quicksand';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useSyncExternalStore } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useKeyRevalidation, useKeyStatus, useSaveRole, useSession } from '@/data';
import { queryClient } from '@/lib/queryClient';
import { useSettings } from '@/store/settings';
import { useTheme } from '@/theme/useTheme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Quicksand_600SemiBold,
    Quicksand_700Bold,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Navigator fontsReady={fontsLoaded || fontError != null} />
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}

function Navigator({ fontsReady }: { fontsReady: boolean }) {
  const theme = useTheme();
  const session = useSession();
  const pendingRole = useSettings((s) => s.pendingRole);
  const setPendingRole = useSettings((s) => s.setPendingRole);
  const { mutate: saveRole } = useSaveRole();

  const signedIn = session.status === 'signedIn';
  const role = session.status === 'signedIn' ? session.role : null;
  const { status: keys } = useKeyStatus(
    session.status === 'signedIn' && session.role ? session.userId : null,
  );
  const unlocked = keys === 'ready';
  useKeyRevalidation();
  // Evita que se vea la paleta por defecto antes de cargar la elegida.
  const settingsReady = useSyncExternalStore(
    (notify) => useSettings.persist.onFinishHydration(notify),
    () => useSettings.persist.hasHydrated(),
  );
  const ready = fontsReady && settingsReady && session.status !== 'loading';

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  // Guarda en la cuenta el rol elegido antes de iniciar sesión.
  useEffect(() => {
    if (!signedIn) return;
    if (role) setPendingRole(null);
    else if (pendingRole) saveRole(pendingRole);
  }, [signedIn, role, pendingRole, saveRole, setPendingRole]);

  if (!ready) return null;

  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.bg } }}
    >
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !role}>
        <Stack.Screen name="choose-role" />
      </Stack.Protected>
      <Stack.Protected guard={role !== null && keys === 'missing'}>
        <Stack.Screen name="key-setup" />
      </Stack.Protected>
      <Stack.Protected guard={role !== null && keys === 'locked'}>
        <Stack.Screen name="recover" />
      </Stack.Protected>
      <Stack.Protected guard={role !== null && keys === 'error'}>
        <Stack.Screen name="key-error" />
      </Stack.Protected>
      <Stack.Protected guard={role !== null && unlocked}>
        <Stack.Screen name="new-phrase" />
        <Stack.Screen name="log-day" />
      </Stack.Protected>
      <Stack.Protected guard={role === 'ella' && unlocked}>
        <Stack.Screen name="(ella)" />
      </Stack.Protected>
      <Stack.Protected guard={role === 'pareja' && unlocked}>
        <Stack.Screen name="(pareja)" />
      </Stack.Protected>
    </Stack>
  );
}
