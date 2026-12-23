/// <reference types="jest" />
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { TicketClosedError } from '@/services/api/supportService';
import { useTicket } from './useTicket';

const mockGetToken = jest.fn();
jest.mock('@clerk/expo', () => ({ useAuth: () => ({ getToken: mockGetToken }) }));

jest.mock('@/services/api/postService', () => ({
  getCurrentUser: async () => ({ id: 7, username: 'pilote', profilePicture: null }),
}));

const mockGetThread = jest.fn();
const mockSend = jest.fn();
const mockResolve = jest.fn();
jest.mock('@/services/api/supportService', () => ({
  TicketClosedError: jest.requireActual('@/services/api/supportService').TicketClosedError,
  getTicketThread: (...args: unknown[]) => mockGetThread(...args),
  sendTicketMessage: (...args: unknown[]) => mockSend(...args),
  resolveTicket: (...args: unknown[]) => mockResolve(...args),
}));

const alertSpy = jest.spyOn(Alert, 'alert');

const first = { id: 1, content: 'Ça plante', createdAt: '2026-12-22T10:00:00.000Z', isMine: true };
const reply = { id: 2, content: 'Merci', createdAt: '2026-12-22T11:00:00.000Z', isMine: true };

beforeEach(() => {
  alertSpy.mockReset();
  mockGetToken.mockReset().mockResolvedValue('tok');
  mockGetThread.mockReset().mockResolvedValue({ title: 'Bug', status: 'OPEN', messages: [first] });
  mockSend.mockReset().mockResolvedValue(reply);
  mockResolve.mockReset().mockResolvedValue(undefined);
});

async function renderLoaded() {
  const view = await renderHook(() => useTicket(12));
  await waitFor(() => expect(view.result.current.loading).toBe(false));
  return view;
}

test('charge l’échange du ticket pour l’utilisateur connecté', async () => {
  const { result } = await renderLoaded();

  expect(mockGetThread).toHaveBeenCalledWith(12, 7, 'tok');
  expect(result.current.thread?.messages).toEqual([first]);
});

test('ticket introuvable : erreur exposée, pas d’échange', async () => {
  mockGetThread.mockRejectedValue(new Error("Ce ticket n'est plus disponible."));
  const { result } = await renderLoaded();

  expect(result.current.thread).toBeNull();
  expect(result.current.error).toBe("Ce ticket n'est plus disponible.");
});

test('répondre ajoute le message à la fin et vide le champ', async () => {
  const { result } = await renderLoaded();
  await act(async () => result.current.setDraft(' Merci '));

  await act(async () => {
    await result.current.send();
  });

  expect(mockSend).toHaveBeenCalledWith(12, 'Merci', 'tok');
  expect(result.current.thread?.messages).toEqual([first, reply]);
  expect(result.current.draft).toBe('');
});

test('échec de la réponse : alerte et texte conservé', async () => {
  mockSend.mockRejectedValue(new Error("Impossible d'envoyer ta réponse."));
  const { result } = await renderLoaded();
  await act(async () => result.current.setDraft('Merci'));

  await act(async () => {
    await result.current.send();
  });

  expect(alertSpy).toHaveBeenCalledWith('Échec', "Impossible d'envoyer ta réponse.");
  expect(result.current.draft).toBe('Merci');
  expect(result.current.thread?.messages).toEqual([first]);
});

test('ticket terminé par le support entre-temps : explique et recharge l’échange', async () => {
  const { result } = await renderLoaded();
  await act(async () => result.current.setDraft('Encore une question'));
  mockSend.mockRejectedValue(new TicketClosedError());
  mockGetThread.mockResolvedValue({ title: 'Bug', status: 'RESOLVED', messages: [first] });

  await act(async () => {
    await result.current.send();
  });

  expect(alertSpy).toHaveBeenCalledWith('Ticket terminé', expect.any(String));
  expect(result.current.thread?.status).toBe('RESOLVED');
  expect(result.current.thread?.messages).toEqual([first]);
  expect(result.current.sending).toBe(false);
});

test('marquer comme résolu : seulement après confirmation', async () => {
  const { result } = await renderLoaded();

  await act(async () => result.current.confirmResolved());
  expect(mockResolve).not.toHaveBeenCalled();

  const buttons = alertSpy.mock.calls[0][2];
  await act(async () => {
    await buttons?.find((button) => button.text === 'Oui, résolu')?.onPress?.();
  });

  expect(mockResolve).toHaveBeenCalledWith(12, 'tok');
  expect(result.current.thread?.status).toBe('RESOLVED');
});
