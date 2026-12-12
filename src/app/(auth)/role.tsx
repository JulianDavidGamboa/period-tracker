import { router } from 'expo-router';
import { View } from 'react-native';

import { useSettings } from '@/store/settings';
import { Button } from '@/ui/Button';
import { RolePicker } from '@/ui/RolePicker';
import { Screen } from '@/ui/Screen';
import { Body, Title } from '@/ui/text';

export default function RoleScreen() {
  const role = useSettings((s) => s.pendingRole) ?? 'ella';
  const setPendingRole = useSettings((s) => s.setPendingRole);

  return (
    <Screen back>
      <Title>¿Cómo vas a usar Luna?</Title>
      <Body>Así te mostramos lo que necesitas.</Body>
      <RolePicker value={role} onChange={setPendingRole} />
      <View style={{ flex: 1 }} />
      <Button
        label="Continuar"
        onPress={() => {
          setPendingRole(role);
          router.push('/signup');
        }}
      />
    </Screen>
  );
}
