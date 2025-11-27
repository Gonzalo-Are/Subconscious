// apps/mobile/__tests__/searchSubscriptions.test.ts
import { jest } from '@jest/globals';
import { searchSubscriptions } from '../app/api/searchSubscriptions';

describe('searchSubscriptions API', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        json: () => Promise.resolve([{ id: 1, name: 'Netflix' }]),
      } as any)
    );
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('returns search results', async () => {
    const results = await searchSubscriptions('netflix');
    expect(Array.isArray(results)).toBe(true);
    expect(results[0].name).toBe('Netflix');
  });
});
