import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';

/**
 * Supabase usa crypto.subtle para el reto PKCE (S256). React Native no lo trae,
 * así que sin esto caería al método "plain".
 */
type CryptoLike = {
  getRandomValues?: unknown;
  subtle?: unknown;
};

if (Platform.OS !== 'web') {
  const scope = globalThis as unknown as { crypto?: CryptoLike };
  const crypto = (scope.crypto ??= {});
  crypto.getRandomValues ??= Crypto.getRandomValues;
  crypto.subtle ??= {
    digest: (algorithm: Crypto.CryptoDigestAlgorithm, data: BufferSource) =>
      Crypto.digest(algorithm, data),
  };
}
