import { Redirect } from 'expo-router';

import { useSession } from '@/data';

export default function Index() {
  const session = useSession();

  if (session.status === 'loading') return null;
  if (session.status === 'signedOut') return <Redirect href="/welcome" />;
  if (session.role === 'ella') return <Redirect href="/home" />;
  if (session.role === 'pareja') return <Redirect href="/companion" />;
  return <Redirect href="/choose-role" />;
}
