import { afterEach, expect, test, vi } from 'vitest';

import { deleteBench } from './parkbankService';

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

test('deletes a bench with the stored bearer token', async () => {
  localStorage.setItem('parkbank.accessToken', 'test-access-token');
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ message: 'Bench deleted.' }),
  });
  vi.stubGlobal('fetch', fetchMock);

  await deleteBench('bench-1');

  const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
  expect(url).toContain('/benches/bench-1');
  expect(options.method).toBe('DELETE');
  expect(new Headers(options.headers).get('Authorization')).toBe('Bearer test-access-token');
});

test.each([
  [401, 'UNAUTHORIZED'],
  [403, 'FORBIDDEN'],
  [404, 'BENCH_NOT_FOUND'],
])('maps delete response %i to %s', async (status, code) => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: false,
      status,
      json: async () => ({}),
    }),
  );

  await expect(deleteBench('bench-1')).rejects.toMatchObject({ status, code });
});
