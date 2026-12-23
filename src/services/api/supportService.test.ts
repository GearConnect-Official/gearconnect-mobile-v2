import {
  createTicket,
  getMyTickets,
  getTicketThread,
  resolveTicket,
  sendTicketMessage,
  TicketClosedError,
} from './supportService';

const mockFetch = jest.fn();
globalThis.fetch = mockFetch as unknown as typeof fetch;

beforeEach(() => mockFetch.mockReset());

function ok(body: unknown) {
  return { ok: true, status: 200, json: async () => body };
}

test('getMyTickets garde le titre, l’état et le dernier message', async () => {
  mockFetch.mockResolvedValue(
    ok({
      tickets: [
        {
          id: 4,
          name: 'Appli qui plante',
          subject: 'technical',
          status: 'IN_PROGRESS',
          messages: [{ id: 9, content: 'On regarde' }],
          updatedAt: '2026-12-22T10:00:00.000Z',
          unread: true,
        },
        { id: 3, name: null, status: 'OPEN', messages: [], updatedAt: '2026-12-20T10:00:00.000Z' },
      ],
    }),
  );

  await expect(getMyTickets('tok')).resolves.toEqual([
    {
      id: 4,
      title: 'Appli qui plante',
      status: 'IN_PROGRESS',
      lastMessage: 'On regarde',
      updatedAt: '2026-12-22T10:00:00.000Z',
      unread: true,
    },
    {
      id: 3,
      title: 'Sans titre',
      status: 'OPEN',
      lastMessage: '',
      updatedAt: '2026-12-20T10:00:00.000Z',
      // Champ absent : API pas encore à jour.
      unread: false,
    },
  ]);
  expect(mockFetch.mock.calls[0][0]).toMatch(/\/landing\/contact\/tickets$/);
});

test('createTicket envoie sujet, titre et message et renvoie l’id', async () => {
  mockFetch.mockResolvedValue(ok({ success: true, ticketId: 12, message: {} }));
  const input = { subject: 'technical', title: 'Bug', message: 'Ça plante' };

  await expect(createTicket(input, 'tok')).resolves.toBe(12);

  const [url, options] = mockFetch.mock.calls[0];
  expect(url).toMatch(/\/landing\/contact$/);
  expect(options.method).toBe('POST');
  expect(options.headers.Authorization).toBe('Bearer tok');
  expect(JSON.parse(options.body)).toEqual(input);
});

test('getTicketThread distingue mes messages de ceux du support', async () => {
  mockFetch.mockResolvedValue(
    ok({
      ticketId: 12,
      title: 'La carte ne charge pas',
      status: 'IN_PROGRESS',
      messages: [
        { id: 1, content: 'Ça plante', createdAt: '2026-12-22T10:00:00.000Z', senderId: 7 },
        { id: 2, content: 'On regarde', createdAt: '2026-12-22T11:00:00.000Z', senderId: 1 },
      ],
    }),
  );

  const thread = await getTicketThread(12, 7, 'tok');

  expect(thread.title).toBe('La carte ne charge pas');
  expect(thread.status).toBe('IN_PROGRESS');
  expect(thread.messages.map((m) => [m.content, m.isMine])).toEqual([
    ['Ça plante', true],
    ['On regarde', false],
  ]);
});

test.each([{}, { title: '' }])('getTicketThread : titre inconnu (%j) -> null', async (body) => {
  mockFetch.mockResolvedValue(ok({ status: 'OPEN', messages: [], ...body }));

  await expect(getTicketThread(12, 7, 'tok')).resolves.toMatchObject({ title: null });
});

test('getTicketThread signale un ticket introuvable (404)', async () => {
  mockFetch.mockResolvedValue({ ok: false, status: 404 });

  await expect(getTicketThread(99, 7, 'tok')).rejects.toThrow("Ce ticket n'est plus disponible.");
});

test('sendTicketMessage renvoie le message créé comme étant le mien', async () => {
  mockFetch.mockResolvedValue(
    ok({
      success: true,
      message: { id: 5, content: 'Merci', createdAt: '2026-12-22T12:00:00.000Z', sender: {} },
    }),
  );

  await expect(sendTicketMessage(12, 'Merci', 'tok')).resolves.toEqual({
    id: 5,
    content: 'Merci',
    createdAt: '2026-12-22T12:00:00.000Z',
    isMine: true,
  });

  const [url, options] = mockFetch.mock.calls[0];
  expect(url).toMatch(/\/landing\/contact\/tickets\/12\/messages$/);
  expect(JSON.parse(options.body)).toEqual({ message: 'Merci' });
});

test('sendTicketMessage distingue un ticket terminé (409)', async () => {
  mockFetch.mockResolvedValue({ ok: false, status: 409 });

  await expect(sendTicketMessage(12, 'Merci', 'tok')).rejects.toBeInstanceOf(TicketClosedError);
});

test('resolveTicket passe le ticket à RESOLVED', async () => {
  mockFetch.mockResolvedValue(ok({ success: true }));

  await resolveTicket(12, 'tok');

  const [url, options] = mockFetch.mock.calls[0];
  expect(url).toMatch(/\/landing\/contact\/tickets\/12\/status$/);
  expect(options.method).toBe('PATCH');
  expect(JSON.parse(options.body)).toEqual({ status: 'RESOLVED' });
});

test('chaque appel a son message d’erreur', async () => {
  mockFetch.mockResolvedValue({ ok: false, status: 500 });

  await expect(getMyTickets('tok')).rejects.toThrow('Impossible de charger tes tickets.');
  await expect(createTicket({ subject: 'other', title: 'a', message: 'b' }, 'tok')).rejects.toThrow(
    "Impossible d'envoyer ton message au support.",
  );
  await expect(getTicketThread(1, 7, 'tok')).rejects.toThrow('Impossible de charger ce ticket.');
  await expect(sendTicketMessage(1, 'a', 'tok')).rejects.toThrow(
    "Impossible d'envoyer ta réponse.",
  );
  await expect(resolveTicket(1, 'tok')).rejects.toThrow(
    'Impossible de marquer le ticket comme résolu.',
  );
});
