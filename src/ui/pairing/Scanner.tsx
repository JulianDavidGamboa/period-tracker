import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRef, useState } from 'react';
import { View } from 'react-native';

import { parseQr } from '@/domain/pairing';
import { useTheme } from '@/theme/useTheme';

import { Button } from '../Button';
import { Card } from '../Card';
import { Body } from '../text';

type Props = {
  onScan: (invite: { code: string; fingerprint: string }) => void;
  onCancel: () => void;
};

export function Scanner({ onScan, onCancel }: Props) {
  const { radius } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [foreign, setForeign] = useState(false);
  // La cámara sigue leyendo el mismo QR varias veces por segundo.
  const done = useRef(false);

  return (
    <Card>
      {permission?.granted ? (
        <View style={{ aspectRatio: 1, borderRadius: radius.sm, overflow: 'hidden' }}>
          <CameraView
            style={{ flex: 1 }}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => {
              const invite = parseQr(data);
              if (!invite) return setForeign(true);
              if (done.current) return;
              done.current = true;
              onScan(invite);
            }}
          />
        </View>
      ) : (
        <>
          <Body>Para leer el código QR, Luna necesita usar la cámara.</Body>
          <Button label="Permitir cámara" onPress={() => void requestPermission()} />
          {permission?.canAskAgain === false && (
            <Body>Actívala en los ajustes del teléfono o escribe el código.</Body>
          )}
        </>
      )}
      {foreign && <Body>Ese QR no es de Luna.</Body>}
      <Button label="Cancelar" variant="link" onPress={onCancel} />
    </Card>
  );
}
