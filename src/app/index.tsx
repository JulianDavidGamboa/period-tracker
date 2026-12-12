import { Redirect } from 'expo-router';
import { ActivityIndicator } from 'react-native';

import { useKeyStatus, useSession } from '@/data';
import { useTheme } from '@/theme/useTheme';
import { Screen } from '@/ui/Screen';

export default function Index() {
  const { colors } = useTheme();
  const session = useSession();
  const { status: keys } = useKeyStatus(
    session.status === 'signedIn' && session.role ? session.userId : null,
  );

  if (session.status === 'signedOut') return <Redirect href="/welcome" />;
  if (session.status === 'signedIn') {
    if (!session.role) return <Redirect href="/choose-role" />;
    if (keys === 'missing') return <Redirect href="/key-setup" />;
    if (keys === 'locked') return <Redirect href="/recover" />;
    if (keys === 'error') return <Redirect href="/key-error" />;
    if (keys === 'ready') {
      return <Redirect href={session.role === 'ella' ? '/home' : '/companion'} />;
    }
  }

  return (
    <Screen>
      <ActivityIndicator color={colors.deep} />
    </Screen>
  );
}
