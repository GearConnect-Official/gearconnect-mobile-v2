import { createReport } from './reportService';

const mockFetch = jest.fn();
globalThis.fetch = mockFetch as unknown as typeof fetch;

beforeEach(() => mockFetch.mockReset());

test('signale un post avec son auteur', async () => {
  mockFetch.mockResolvedValue({ ok: true, status: 201 });

  await createReport({ userId: 42, postId: 9, reason: 'SPAM', description: 'Pub' }, 'tok');

  const [url, options] = mockFetch.mock.calls[0];
  expect(url).toMatch(/\/reports$/);
  expect(options.method).toBe('POST');
  expect(options.headers.Authorization).toBe('Bearer tok');
  expect(JSON.parse(options.body)).toEqual({
    reportedUserId: 42,
    reportedPostId: 9,
    reason: 'SPAM',
    description: 'Pub',
  });
});

test('signale un compte seul, sans champ de contenu', async () => {
  mockFetch.mockResolvedValue({ ok: true, status: 201 });

  await createReport({ userId: 42, reason: 'FAKE_ACCOUNT' }, 'tok');

  expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toEqual({
    reportedUserId: 42,
    reason: 'FAKE_ACCOUNT',
  });
});

test('signale une erreur de l’API', async () => {
  mockFetch.mockResolvedValue({ ok: false, status: 500 });

  await expect(createReport({ userId: 42, reason: 'SPAM' }, 'tok')).rejects.toThrow(
    "Impossible d'envoyer le signalement.",
  );
});
