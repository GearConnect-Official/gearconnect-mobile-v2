import { followUser, getFollowList, unfollowUser } from './followService';

const mockFetch = jest.fn();
globalThis.fetch = mockFetch as unknown as typeof fetch;

beforeEach(() => mockFetch.mockReset());

function okResponse(followersCount: number, followingCount: number) {
  return {
    ok: true,
    status: 200,
    json: async () => ({ success: true, message: 'ok', followersCount, followingCount }),
  };
}

test('followUser envoie followerId et followingId et renvoie seulement les compteurs', async () => {
  mockFetch.mockResolvedValue(okResponse(13, 4));

  await expect(followUser(7, 42, 'tok')).resolves.toEqual({
    followersCount: 13,
    followingCount: 4,
  });

  const [url, options] = mockFetch.mock.calls[0];
  expect(url).toMatch(/\/users\/follow$/);
  expect(options.method).toBe('POST');
  expect(options.headers.Authorization).toBe('Bearer tok');
  expect(JSON.parse(options.body)).toEqual({ followerId: 7, followingId: 42 });
});

test('followUser signale la limite de débit (429)', async () => {
  mockFetch.mockResolvedValue({ ok: false, status: 429 });

  await expect(followUser(7, 42, 'tok')).rejects.toThrow('Trop de requêtes, réessaie plus tard.');
});

test('followUser garde le message générique pour les autres erreurs', async () => {
  mockFetch.mockResolvedValue({ ok: false, status: 403 });

  await expect(followUser(7, 42, 'tok')).rejects.toThrow('Impossible de suivre ce profil.');
});

test('unfollowUser appelle /users/unfollow et renvoie les compteurs', async () => {
  mockFetch.mockResolvedValue(okResponse(12, 4));

  await expect(unfollowUser(7, 42, 'tok')).resolves.toEqual({
    followersCount: 12,
    followingCount: 4,
  });

  const [url, options] = mockFetch.mock.calls[0];
  expect(url).toMatch(/\/users\/unfollow$/);
  expect(JSON.parse(options.body)).toEqual({ followerId: 7, followingId: 42 });
});

test('unfollowUser garde le message générique en cas d’erreur', async () => {
  mockFetch.mockResolvedValue({ ok: false, status: 404 });

  await expect(unfollowUser(7, 42, 'tok')).rejects.toThrow(
    'Impossible de ne plus suivre ce profil.',
  );
});

const bob = { id: 2, username: 'bob', name: 'Bob', profilePicture: null, isVerify: false };

test.each([
  ['followers', 'followers'],
  ['following', 'follows'],
] as const)('getFollowList %s appelle /%s et annonce la page suivante', async (list, path) => {
  mockFetch.mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ users: [bob], pagination: { currentPage: 2, hasMore: true } }),
  });

  await expect(getFollowList(42, list, 2, 'tok')).resolves.toEqual({ users: [bob], nextPage: 3 });

  const [url, options] = mockFetch.mock.calls[0];
  expect(url).toMatch(new RegExp(`/users/42/${path}\\?details=true&page=2$`));
  expect(options.headers.Authorization).toBe('Bearer tok');
});

test('getFollowList : dernière page et erreurs', async () => {
  mockFetch.mockResolvedValueOnce({
    ok: true,
    status: 200,
    json: async () => ({ users: [], pagination: { currentPage: 1, hasMore: false } }),
  });
  await expect(getFollowList(42, 'followers', 1, 'tok')).resolves.toEqual({
    users: [],
    nextPage: null,
  });

  mockFetch.mockResolvedValueOnce({ ok: false, status: 404 });
  await expect(getFollowList(42, 'followers', 1, 'tok')).rejects.toThrow(
    "Ce compte n'est plus disponible.",
  );
  mockFetch.mockResolvedValueOnce({ ok: false, status: 500 });
  await expect(getFollowList(42, 'followers', 1, 'tok')).rejects.toThrow(
    'Impossible de charger la liste.',
  );
});

test('getFollowList transmet la recherche encodée', async () => {
  mockFetch.mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ users: [bob], pagination: { currentPage: 1, hasMore: false } }),
  });

  await getFollowList(42, 'followers', 1, 'tok', 'bob & co');

  expect(mockFetch.mock.calls[0][0]).toMatch(/details=true&page=1&query=bob%20%26%20co$/);
});
