import { followUser, unfollowUser } from './followService';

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

  await expect(followUser(7, 42, 'tok')).rejects.toThrow('Attends une minute et réessaie.');
});

test('followUser garde le message générique pour les autres erreurs', async () => {
  mockFetch.mockResolvedValue({ ok: false, status: 403 });

  await expect(followUser(7, 42, 'tok')).rejects.toThrow(
    'L’abonnement n’a pas pu être enregistré. Réessaie.',
  );
});

test('followUser remplace l’erreur réseau brute par un message lisible', async () => {
  // fetch lève une erreur (et ne renvoie pas de réponse) quand le serveur est injoignable.
  mockFetch.mockRejectedValue(new TypeError('Network request failed'));

  await expect(followUser(7, 42, 'tok')).rejects.toThrow(
    'Pas de connexion. Vérifie ton réseau et réessaie.',
  );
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
    'Le désabonnement n’a pas pu être enregistré. Réessaie.',
  );
});
