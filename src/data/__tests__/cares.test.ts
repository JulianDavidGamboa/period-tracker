import { deriveKeys, pairKey, sealJson } from '@/crypto';
import { careLabels, type CareKind } from '@/domain/care';

import { fetchCares, sendCares } from '../cares';

type Row = { id: string; status: string; rating: number | null; payload: string };
let mockRows: Row[] = [];
let mockInserted: { couple_id: string; day: string; payload: string }[] = [];

jest.mock('../supabase', () => {
  const query = {
    select: () => query,
    eq: () => query,
    or: () => query,
    order: () => query,
    abortSignal: async () => ({ data: mockRows, error: null }),
  };
  return {
    getSupabase: () => ({
      from: () => ({
        ...query,
        insert: (rows: typeof mockInserted) => {
          mockInserted = rows;
          return { abortSignal: async () => ({ error: null }) };
        },
      }),
    }),
  };
});
jest.mock('../keys', () => ({ readMasterKey: async () => new Uint8Array(32).fill(1) }));
jest.mock('expo-secure-store', () => ({}));

const ella = deriveKeys(new Uint8Array(32).fill(2));
const couple = { id: 'vinculo', partnerKey: ella.publicKey };
const key = pairKey(ella, deriveKeys(new Uint8Array(32).fill(1)).publicKey);
const row = (id: string, payload: string): Row => ({
  id,
  status: 'pendiente',
  rating: null,
  payload,
});

test('lo que se envía va cifrado y la otra persona lo puede leer', async () => {
  await sendCares('el', couple, '2026-12-14', ['masaje']);
  expect(mockInserted).toEqual([
    { couple_id: 'vinculo', day: '2026-12-14', payload: expect.any(String) },
  ]);
  expect(mockInserted[0]!.payload).not.toContain('masaje');

  mockRows = [row('1', mockInserted[0]!.payload)];
  expect(await fetchCares('el', couple, { pending: true })).toEqual([
    { id: '1', kind: 'masaje', status: 'pendiente', rating: null },
  ]);
});

test('uno ilegible no esconde los demás', async () => {
  mockRows = [
    row('1', 'basura'),
    row('2', sealJson(key, { care: 'casa' }, 'luna/v1/care:vinculo')),
    row('3', sealJson(key, { care: 'casa' }, 'luna/v1/care:otro-vinculo')),
  ];
  expect((await fetchCares('el', couple, { day: '2026-12-14' })).map((c) => c.id)).toEqual(['2']);
});

test('el largo de lo cifrado no delata el cuidado', async () => {
  await sendCares('el', couple, '2026-12-14', Object.keys(careLabels) as CareKind[]);
  expect(new Set(mockInserted.map((r) => r.payload.length)).size).toBe(1);
});
