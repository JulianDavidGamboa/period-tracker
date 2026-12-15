import { Alert } from 'react-native';

export function confirmUnlink(unlink: () => void) {
  Alert.alert('¿Desvincular?', 'Tu pareja dejará de recibir información nueva.', [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Desvincular', style: 'destructive', onPress: unlink },
  ]);
}
