import { deriveKeys, pairKey, sealJson } from '@/crypto';
import { careLabels, type CareKind } from '@/domain/care';

import { fetchCares, sendCares } from '../cares';

type Row = { id: string; status: string; rating: number | null; payload: string };
let mockRows: Row[] = [];
let mockInserted: { id: string; couple_id: string; day: string; payload: string }[] = [];
let mockInsertError: { code: string } | null = null;
let mockCalls: [string, ...unknown[]][] = [];

jest.mock('../supabase', () => {
  const query = {
    select: () => query,
    eq: (...args: unknown[]) => (mockCalls.push(['eq', ...args]), query),
    or: (...args: unknown[]) => (mockCalls.push(['or', ...args]), query),
    order: (...args: unknown[]) => (mockCalls.push(['order', ...args]), query),
    abortSignal: async () => ({ data: mockRows, error: null }),
  };
  return {
    getSupabase: () => ({
      from: () => ({
        ...query,
        insert: (rows: typeof mockInserted) => {
          mockInserted = rows;
          return { abortSignal: async () => ({ error: mockInsertError }) };
        },
      }),
    }),
  };
});
jest.mock('../keys', () => ({ readMasterKey: async () => new Uint8Array(32).fill(1) }));
jest.mock('expo-secure-store', () => ({}));
jest.mock('expo-crypto', () => ({ randomUUID: () => globalThis.crypto.randomUUID() }));

beforeEach(() => {
  mockCalls = [];
  mockInsertError = null;
});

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
    {
      id: expect.any(String),
      couple_id: 'vinculo',
      day: '2026-12-14',
      payload: expect.any(String),
    },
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

test('los de un día incluyen los calificados ese día y los pendientes', async () => {
  mockRows = [];
  await fetchCares('el', couple, { day: '2026-12-14' });
  expect(mockCalls).toContainEqual([
    'or',
    'day.eq.2026-12-14,rated_day.eq.2026-12-14,status.eq.pendiente',
  ]);
  expect(mockCalls).not.toContainEqual(['eq', 'status', 'pendiente']);
});

test('ella solo pide los pendientes', async () => {
  mockRows = [];
  await fetchCares('ella', couple, { pending: true });
  expect(mockCalls).toContainEqual(['eq', 'status', 'pendiente']);
  expect(mockCalls.some(([op]) => op === 'or')).toBe(false);
});

test('el orden es por envío y, a igual hora, por id', async () => {
  mockRows = [];
  await fetchCares('el', couple, { day: '2026-12-14' });
  expect(mockCalls.filter(([op]) => op === 'order').map(([, col]) => col)).toEqual([
    'created_at',
    'id',
  ]);
});

describe('un reintento no duplica cuidados', () => {
  const ids = () => mockInserted.map((r) => r.id);

  test('si se pierde la respuesta, el reintento manda los mismos id', async () => {
    mockInsertError = { code: '08006' };
    await expect(sendCares('el', couple, '2026-12-20', ['masaje', 'casa'])).rejects.toThrow();
    const first = ids();
    expect(new Set(first).size).toBe(2);

    mockInsertError = null;
    await sendCares('el', couple, '2026-12-20', ['masaje', 'casa']);
    expect(ids()).toEqual(first);
  });

  test('si la base dice que ya existe, cuenta como enviado', async () => {
    mockInsertError = { code: '23505' };
    await expect(sendCares('el', couple, '2026-12-21', ['masaje'])).resolves.toBeUndefined();
  });

  test('tras enviar bien, otro envío igual es un cuidado nuevo', async () => {
    await sendCares('el', couple, '2026-12-22', ['masaje']);
    const first = ids();
    await sendCares('el', couple, '2026-12-22', ['masaje']);
    expect(ids()).not.toEqual(first);
  });
});
