import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { useCreateInvite } from '@/data';
import { useTheme } from '@/theme/useTheme';

import { Button } from '../Button';
import { Card } from '../Card';
import { Body, ErrorText } from '../text';
import { Digits } from './Digits';

/** Un poco menos de los 15 minutos que dura en el servidor. */
const INVITE_LIFETIME = 14 * 60 * 1000;

/** El QR y el código de ella. Se renueva solo cuando vence. */
export function Invite({ userId }: { userId: string }) {
  const { colors, spacing } = useTheme();
  const { mutate, data, error } = useCreateInvite(userId);

  useEffect(() => mutate(), [mutate]);
  useEffect(() => {
    if (!data) return;
    // Se cuenta en este teléfono: su reloj puede no coincidir con el del servidor.
    const timer = setTimeout(() => mutate(), INVITE_LIFETIME);
    return () => clearTimeout(timer);
  }, [data, mutate]);

  return (
    <Card style={{ alignItems: 'center', gap: spacing.md }}>
      <Body style={{ textAlign: 'center' }}>
        Pídele a tu pareja que escanee este código desde su app
      </Body>
      {data ? (
        <>
          <View style={{ padding: spacing.md, backgroundColor: colors.surface }}>
            <QRCode
              value={data.qr}
              size={180}
              color={colors.text}
              backgroundColor={colors.surface}
            />
          </View>
          <Body>o comparte el código</Body>
          <Digits>{data.code}</Digits>
          <Body style={{ color: colors.deep }}>Esperando a tu pareja…</Body>
        </>
      ) : (
        !error && <ActivityIndicator color={colors.deep} />
      )}
      <ErrorText error={error} />
      {error && <Button label="Reintentar" variant="outline" onPress={() => mutate()} />}
    </Card>
  );
}
