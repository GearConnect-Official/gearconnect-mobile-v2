import { getMyVerificationRequest, sendVerificationRequest } from './verificationService';

const mockFetch = jest.fn();
globalThis.fetch = mockFetch as unknown as typeof fetch;

beforeEach(() => mockFetch.mockReset());

const apiRequest = {
  id: 3,
  userId: 7,
  status: 'PENDING',
  message: 'Je suis pilote',
  createdAt: '2026-12-22T10:00:00.000Z',
  user: { id: 7, username: 'pilote' },
};
const request = {
  status: 'PENDING',
  message: 'Je suis pilote',
  createdAt: '2026-12-22T10:00:00.000Z',
};

test('getMyVerificationRequest renvoie la demande sans les champs inutiles', async () => {
  mockFetch.mockResolvedValue({ ok: true, status: 200, json: async () => apiRequest });

  await expect(getMyVerificationRequest('tok')).resolves.toEqual(request);

  const [url, options] = mockFetch.mock.calls[0];
  expect(url).toMatch(/\/users\/verification\/request\/check$/);
  expect(options.headers.Authorization).toBe('Bearer tok');
});

test('getMyVerificationRequest renvoie null si aucune demande (404)', async () => {
  mockFetch.mockResolvedValue({ ok: false, status: 404 });

  await expect(getMyVerificationRequest('tok')).resolves.toBeNull();
});

test('getMyVerificationRequest signale les autres erreurs', async () => {
  mockFetch.mockResolvedValue({ ok: false, status: 500 });

  await expect(getMyVerificationRequest('tok')).rejects.toThrow(
    'Impossible de charger ta demande de certification.',
  );
});

test('sendVerificationRequest envoie le message', async () => {
  mockFetch.mockResolvedValue({ ok: true, status: 201, json: async () => apiRequest });

  await expect(sendVerificationRequest('Je suis pilote', 'tok')).resolves.toEqual(request);

  const [url, options] = mockFetch.mock.calls[0];
  expect(url).toMatch(/\/users\/verification\/request$/);
  expect(options.method).toBe('POST');
  expect(JSON.parse(options.body)).toEqual({ message: 'Je suis pilote' });
});

test('sendVerificationRequest explique le refus de l’API (déjà certifié ou déjà en cours)', async () => {
  mockFetch.mockResolvedValue({ ok: false, status: 400 });

  await expect(sendVerificationRequest('Je suis pilote', 'tok')).rejects.toThrow(
    'Ton compte est déjà certifié ou ta demande est déjà en cours.',
  );
});
