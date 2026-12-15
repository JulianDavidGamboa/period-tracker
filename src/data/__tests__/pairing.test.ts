import { deriveKeys, pairKey, sealJson } from '@/crypto';

import { confirmPartner, fetchCouple, fetchSharedStatus } from '../pairing';

const mockStore = new Map<string, string>();
let mockRow: { couple_id: string; partner_key: string };
let mockShared: { payload: string } | null = null;

jest.mock('expo-secure-store', () => ({
  getItemAsync: async (name: string) => mockStore.get(name) ?? null,
  setItemAsync: async (name: string, value: string) => void mockStore.set(name, value),
  deleteItemAsync: async (name: string) => void mockStore.delete(name),
}));
jest.mock('../supabase', () => ({
  getSupabase: () => ({
    rpc: () => ({ abortSignal: async () => ({ data: [mockRow], error: null }) }),
    from: () => ({
      select: () => ({
        eq: () => ({
          abortSignal: () => ({ maybeSingle: async () => ({ data: mockShared, error: null }) }),
        }),
      }),
    }),
  }),
}));
jest.mock('../keys', () => ({ readMasterKey: async () => new Uint8Array(32).fill(1) }));

const partner = deriveKeys(new Uint8Array(32).fill(2)).publicKey;

test('un vínculo nuevo con la misma pareja vuelve a pedir los dígitos', async () => {
  mockRow = { couple_id: 'primero', partner_key: partner };
  await confirmPartner('ella', { id: 'primero', partnerKey: partner });
  expect((await fetchCouple('ella'))?.confirmed).toBe(true);

  // Él desvincula desde su teléfono y vuelven a vincularse.
  mockRow = { couple_id: 'segundo', partner_key: partner };
  expect((await fetchCouple('ella'))?.confirmed).toBe(false);
});

test('él descifra con la llave de pareja lo que publicó ella', async () => {
  const ella = deriveKeys(new Uint8Array(32).fill(2));
  const couple = { id: 'vinculo', partnerKey: ella.publicKey };
  expect(await fetchSharedStatus('el', couple)).toBeNull();

  const status = { date: '2026-12-10', phase: 'lutea', cycleDay: 20, mascot: 'nube' };
  const key = pairKey(ella, deriveKeys(new Uint8Array(32).fill(1)).publicKey);
  mockShared = { payload: sealJson(key, status, 'luna/v1/shared:vinculo') };
  expect(await fetchSharedStatus('el', couple)).toEqual(status);

  // Algo que se descifra pero no se entiende no es lo mismo que no haber publicado.
  mockShared = { payload: sealJson(key, { phase: 'lutea' }, 'luna/v1/shared:vinculo') };
  await expect(fetchSharedStatus('el', couple)).rejects.toThrow('No pudimos leer');
});
