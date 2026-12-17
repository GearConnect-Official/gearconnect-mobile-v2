import { getUserProfile } from './userService';

const mockFetch = jest.fn();
globalThis.fetch = mockFetch as unknown as typeof fetch;

beforeEach(() => mockFetch.mockReset());

test("getUserProfile signale qu'un compte supprimé n'est plus disponible (404)", async () => {
  mockFetch.mockResolvedValue({ ok: false, status: 404 });

  await expect(getUserProfile(3, 'tok')).rejects.toThrow("Ce compte n'est plus disponible.");
});

test('getUserProfile garde le message générique pour les autres erreurs', async () => {
  mockFetch.mockResolvedValue({ ok: false, status: 500 });

  await expect(getUserProfile(3, 'tok')).rejects.toThrow('Impossible de charger le profil.');
});

test('getUserProfile normalise le profil renvoyé par l’API', async () => {
  mockFetch.mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ id: 3, username: 'bob', name: null, isVerify: true }),
  });

  await expect(getUserProfile(3, 'tok')).resolves.toEqual({
    id: 3,
    username: 'bob',
    name: '',
    description: null,
    profilePicture: null,
    isVerify: true,
    isFollowing: false,
    followersCount: 0,
    followingCount: 0,
  });
});

test('getUserProfile reprend le suivi et les compteurs renvoyés par l’API', async () => {
  mockFetch.mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({
      id: 3,
      username: 'bob',
      isFollowing: true,
      followersCount: 12,
      followingCount: 3,
    }),
  });

  await expect(getUserProfile(3, 'tok')).resolves.toEqual(
    expect.objectContaining({ isFollowing: true, followersCount: 12, followingCount: 3 }),
  );
});
