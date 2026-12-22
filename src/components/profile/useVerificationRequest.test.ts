/// <reference types="jest" />
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useVerificationRequest } from './useVerificationRequest';

const mockGetToken = jest.fn();
jest.mock('@clerk/expo', () => ({ useAuth: () => ({ getToken: mockGetToken }) }));

const mockGetCurrentUser = jest.fn();
jest.mock('@/services/api/postService', () => ({
  getCurrentUser: (...args: unknown[]) => mockGetCurrentUser(...args),
}));

const mockGetRequest = jest.fn();
const mockSendRequest = jest.fn();
jest.mock('@/services/api/verificationService', () => ({
  getMyVerificationRequest: (...args: unknown[]) => mockGetRequest(...args),
  sendVerificationRequest: (...args: unknown[]) => mockSendRequest(...args),
}));

const me = { id: 7, username: 'pilote', profilePicture: null, isVerify: false };
const pending = { status: 'PENDING', message: 'Moi', createdAt: '2026-12-22T10:00:00.000Z' };

beforeEach(() => {
  mockGetToken.mockReset().mockResolvedValue('tok');
  mockGetCurrentUser.mockReset().mockResolvedValue(me);
  mockGetRequest.mockReset().mockResolvedValue(null);
  mockSendRequest.mockReset().mockResolvedValue(pending);
});

async function renderLoaded() {
  const view = await renderHook(() => useVerificationRequest());
  await waitFor(() => expect(view.result.current.loading).toBe(false));
  return view;
}

test('sans demande : affiche le formulaire', async () => {
  const { result } = await renderLoaded();

  expect(result.current.step).toBe('form');
  expect(result.current.wasRejected).toBe(false);
});

test('demande en attente : ne propose plus le formulaire', async () => {
  mockGetRequest.mockResolvedValue(pending);
  const { result } = await renderLoaded();

  expect(result.current.step).toBe('pending');
  expect(result.current.request).toEqual(pending);
});

test('demande refusée : formulaire de nouveau disponible', async () => {
  mockGetRequest.mockResolvedValue({ ...pending, status: 'REJECTED' });
  const { result } = await renderLoaded();

  expect(result.current.step).toBe('form');
  expect(result.current.wasRejected).toBe(true);
});

test('compte certifié : prioritaire sur la demande', async () => {
  mockGetCurrentUser.mockResolvedValue({ ...me, isVerify: true });
  mockGetRequest.mockResolvedValue(pending);
  const { result } = await renderLoaded();

  expect(result.current.step).toBe('certified');
});

test('erreur de chargement : exposée, puis effacée si on réessaie', async () => {
  mockGetRequest.mockRejectedValueOnce(new Error('Impossible de charger.'));
  const { result } = await renderLoaded();
  expect(result.current.loadError).toBe('Impossible de charger.');

  await act(async () => {
    await result.current.reload();
  });

  expect(result.current.loadError).toBeNull();
  expect(result.current.step).toBe('form');
});

test('envoyer : message nettoyé, puis demande en attente', async () => {
  const { result } = await renderLoaded();
  await act(async () => result.current.setMessage('  Je suis pilote  '));

  await act(async () => {
    await result.current.send();
  });

  expect(mockSendRequest).toHaveBeenCalledWith('Je suis pilote', 'tok');
  expect(result.current.step).toBe('pending');
  expect(result.current.message).toBe('');
});

test('envoyer sans message : ne fait rien', async () => {
  const { result } = await renderLoaded();
  await act(async () => result.current.setMessage('   '));

  await act(async () => {
    await result.current.send();
  });

  expect(mockSendRequest).not.toHaveBeenCalled();
});

test('échec de l’envoi : erreur affichée et message conservé', async () => {
  mockSendRequest.mockRejectedValue(new Error("Impossible d'envoyer."));
  const { result } = await renderLoaded();
  await act(async () => result.current.setMessage('Je suis pilote'));

  await act(async () => {
    await result.current.send();
  });

  expect(result.current.sendError).toBe("Impossible d'envoyer.");
  expect(result.current.step).toBe('form');
  expect(result.current.message).toBe('Je suis pilote');
  expect(result.current.sending).toBe(false);
});
