import { deriveKeys } from '@/crypto';

import { confirmPartner, fetchCouple } from '../pairing';

const mockStore = new Map<string, string>();
let mockRow: { couple_id: string; partner_key: string };

jest.mock('expo-secure-store', () => ({
  getItemAsync: async (name: string) => mockStore.get(name) ?? null,
  setItemAsync: async (name: string, value: string) => void mockStore.set(name, value),
  deleteItemAsync: async (name: string) => void mockStore.delete(name),
}));
jest.mock('../supabase', () => ({
  getSupabase: () => ({
    rpc: () => ({ abortSignal: async () => ({ data: [mockRow], error: null }) }),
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
