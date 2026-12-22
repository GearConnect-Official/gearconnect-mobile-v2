import type { Post } from '@/types/post.types';
import { toFormFile } from '@/utils/uploadUtils';
import { createPost, getPostById, getPosts } from './postService';

jest.mock('@/utils/uploadUtils', () => ({ toFormFile: jest.fn() }));

const mockFetch = jest.fn();
globalThis.fetch = mockFetch as unknown as typeof fetch;

function apiPost(overrides: Partial<Post> = {}): Post {
  return {
    id: 1,
    body: 'hello',
    createdAt: '2024-01-01',
    media: [],
    user: { id: 9, username: 'auteur', profilePicture: null },
    interactions: [],
    _count: { comments: 0, shares: 0 },
    ...overrides,
  };
}

function resolveWith(data: unknown, ok = true) {
  mockFetch.mockResolvedValue({ ok, json: async () => data, text: async () => '' });
}

beforeEach(() => {
  mockFetch.mockReset();
});

test('dérive likeCount des interactions, commentCount et shareCount de _count', async () => {
  resolveWith([
    apiPost({
      // le legacy Interaction.comment/share ne doit PAS être compté : tout vient de _count
      interactions: [
        { userId: 1, like: true, share: true, comment: 'legacy' },
        { userId: 2, like: true, share: false, comment: null },
        { userId: 3, like: false, share: true, comment: null },
      ],
      _count: { comments: 5, shares: 7 },
    }),
  ]);

  const page = await getPosts(1, 1, 'tok');

  expect(page.posts[0].likeCount).toBe(2);
  expect(page.posts[0].shareCount).toBe(7); // depuis _count (modèle Share dédié), pas le legacy (=2)
  expect(page.posts[0].commentCount).toBe(5); // depuis _count, pas le legacy (=1)
  expect(page.posts[0].likedByMe).toBe(true);
});

test('likedByMe est false si l’utilisateur courant n’a pas liké', async () => {
  resolveWith([
    apiPost({ interactions: [{ userId: 2, like: true, share: false, comment: null }] }),
  ]);

  const page = await getPosts(1, 1, 'tok');

  expect(page.posts[0].likedByMe).toBe(false);
});

test('nextPage vaut page+1 quand la page est pleine, null quand elle est incomplète', async () => {
  resolveWith(Array.from({ length: 10 }, (_, i) => apiPost({ id: i + 1 })));
  expect((await getPosts(1, 1, 'tok')).nextPage).toBe(2);

  resolveWith([apiPost({ id: 1 })]);
  expect((await getPosts(2, 1, 'tok')).nextPage).toBeNull();
});

test('lève une erreur si la réponse n’est pas ok', async () => {
  resolveWith(null, false);

  await expect(getPosts(1, 1, 'tok')).rejects.toThrow('Impossible de charger le feed.');
});

test('getPostById appelle GET /posts/:id et normalise le post', async () => {
  resolveWith(
    apiPost({
      id: 42,
      interactions: [{ userId: 1, like: true, share: false, comment: null }],
      _count: { comments: 2, shares: 3 },
    }),
  );

  const post = await getPostById(42, 1, 'tok');

  expect(mockFetch).toHaveBeenCalledWith(
    expect.stringMatching(/\/posts\/42\?userId=1$/),
    expect.objectContaining({ headers: { Authorization: 'Bearer tok' } }),
  );
  expect(post).toMatchObject({
    id: 42,
    likeCount: 1,
    commentCount: 2,
    shareCount: 3,
    likedByMe: true,
  });
});

test('getPostById lève une erreur si la réponse n’est pas ok', async () => {
  resolveWith(null, false);

  await expect(getPostById(42, 1, 'tok')).rejects.toThrow('Impossible de charger le post partagé.');
});

/** Fait préparer un fichier de ce poids pour chaque média du post. */
function mockFileOf(megabytes: number) {
  (toFormFile as jest.Mock).mockResolvedValue({ size: megabytes * 1024 * 1024 });
}

const newPost = {
  body: 'Ma sortie',
  userId: 1,
  media: [{ uri: 'file:///video.mp4', type: 'VIDEO' as const }],
};

test('createPost — envoie la description et les médias préparés', async () => {
  mockFileOf(60);
  resolveWith(apiPost());

  await createPost(newPost, 'tok');

  expect(toFormFile).toHaveBeenCalledWith(newPost.media[0]);
  expect(mockFetch).toHaveBeenCalledWith(
    expect.stringMatching(/\/posts$/),
    expect.objectContaining({ method: 'POST', headers: { Authorization: 'Bearer tok' } }),
  );
});

test("createPost — plus de 100 Mo au total : message clair, rien n'est envoyé", async () => {
  mockFileOf(60);

  await expect(
    createPost({ ...newPost, media: [newPost.media[0], newPost.media[0]] }, 'tok'),
  ).rejects.toThrow('Ton post dépasse 100 Mo');
  expect(mockFetch).not.toHaveBeenCalled();
});

test("createPost — affiche le message de l'API en cas de refus", async () => {
  mockFileOf(1);
  resolveWith({ error: 'Une image dépasse 10 Mo' }, false);

  await expect(createPost(newPost, 'tok')).rejects.toThrow(/^Une image dépasse 10 Mo$/);
});
