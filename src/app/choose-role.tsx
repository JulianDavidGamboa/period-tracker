import { useState } from 'react';

import { useSaveRole, useSignOut, type Role } from '@/data';
import { useSettings } from '@/store/settings';
import { Button } from '@/ui/Button';
import { RolePicker } from '@/ui/RolePicker';
import { Screen } from '@/ui/Screen';
import { TermsCheckbox } from '@/ui/TermsCheckbox';
import { Body, ErrorText, Title } from '@/ui/text';

export default function ChooseRole() {
  const pendingRole = useSettings((s) => s.pendingRole);
  const [role, setRole] = useState<Role>(pendingRole ?? 'ella');
  const [accepted, setAccepted] = useState(false);
  const saveRole = useSaveRole();
  const signOut = useSignOut();

  return (
    <Screen>
      <Title>¿Cómo vas a usar Luna?</Title>
      <Body>Así te mostramos lo que necesitas.</Body>
      <RolePicker value={role} onChange={setRole} />
      <TermsCheckbox checked={accepted} onChange={setAccepted} />
      <Button
        label="Continuar"
        disabled={!accepted || saveRole.isPending}
        onPress={() => saveRole.mutate(role)}
      />
      <Button label="Cerrar sesión" variant="link" onPress={() => signOut.mutate()} />
      <ErrorText error={saveRole.error ?? signOut.error} />
    </Screen>
  );
}
