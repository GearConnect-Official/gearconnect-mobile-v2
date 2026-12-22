import { act, renderHook, waitFor } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';
import { getCurrentUser } from '@/services/api/postService';
import { useCanCreateEvent } from './useCanCreateEvent';

jest.mock('@/services/api/postService', () => ({
  getCurrentUser: jest.fn(),
}));

const mockGetToken = jest.fn();
jest.mock('@clerk/expo', () => ({
  useAuth: () => ({ getToken: mockGetToken }),
}));

// `useFocusEffect` se comporte comme un `useEffect` ; le dernier callback est gardé
// pour simuler un retour sur l'écran avec `refocus()`.
let mockFocusCallback: (() => void) | null = null;
jest.mock('expo-router', () => {
  const { useEffect } = require('react');
  return {
    useFocusEffect: (callback: () => void) => {
      mockFocusCallback = callback;
      useEffect(callback, [callback]);
    },
  };
});
const refocus = () => mockFocusCallback?.();

/** Simule un passage de l'app en arrière-plan ou au premier plan. */
let changeAppState: (state: AppStateStatus) => void = () => {};
const removeListener = jest.fn();

const user = { id: 1, username: 'pilote', profilePicture: null };
const mockCertified = (isVerify: boolean) =>
  (getCurrentUser as jest.Mock).mockResolvedValue({ ...user, isVerify });

beforeEach(() => {
  jest.resetAllMocks();
  mockGetToken.mockResolvedValue('token-abc');
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, listener) => {
    changeAppState = listener;
    return { remove: removeListener };
  });
});

test('compte certifié : peut créer un événement', async () => {
  mockCertified(true);

  const { result } = await renderHook(() => useCanCreateEvent());

  await waitFor(() => expect(result.current).toBe(true));
  expect(getCurrentUser).toHaveBeenCalledWith('token-abc');
});

test('compte non certifié : ne peut pas', async () => {
  mockCertified(false);

  const { result } = await renderHook(() => useCanCreateEvent());

  await waitFor(() => expect(getCurrentUser).toHaveBeenCalled());
  expect(result.current).toBe(false);
});

test("certification acceptée entre-temps : le bouton apparaît au retour sur l'écran", async () => {
  mockCertified(false);
  const { result } = await renderHook(() => useCanCreateEvent());
  await waitFor(() => expect(getCurrentUser).toHaveBeenCalledTimes(1));

  mockCertified(true);
  await act(async () => refocus());

  expect(result.current).toBe(true);
});

test("certification acceptée entre-temps : le bouton apparaît au retour dans l'app", async () => {
  mockCertified(false);
  const { result } = await renderHook(() => useCanCreateEvent());
  await waitFor(() => expect(getCurrentUser).toHaveBeenCalledTimes(1));

  mockCertified(true);
  await act(async () => changeAppState('background'));
  expect(getCurrentUser).toHaveBeenCalledTimes(1);
  await act(async () => changeAppState('active'));

  expect(result.current).toBe(true);
});

test('certification retirée : le bouton disparaît', async () => {
  mockCertified(true);
  const { result } = await renderHook(() => useCanCreateEvent());
  await waitFor(() => expect(result.current).toBe(true));

  mockCertified(false);
  await act(async () => refocus());

  expect(result.current).toBe(false);
});

test('coupure réseau au premier chargement : le bouton apparaît au retour suivant', async () => {
  (getCurrentUser as jest.Mock).mockRejectedValue(new Error('network'));
  const { result } = await renderHook(() => useCanCreateEvent());
  await waitFor(() => expect(getCurrentUser).toHaveBeenCalled());
  expect(result.current).toBe(false);

  mockCertified(true);
  await act(async () => refocus());

  expect(result.current).toBe(true);
});

test('coupure réseau plus tard : le bouton reste affiché', async () => {
  mockCertified(true);
  const { result } = await renderHook(() => useCanCreateEvent());
  await waitFor(() => expect(result.current).toBe(true));

  (getCurrentUser as jest.Mock).mockRejectedValue(new Error('network'));
  await act(async () => refocus());

  expect(result.current).toBe(true);
});

test("pas de token : ne peut pas, sans appeler l'API", async () => {
  mockGetToken.mockResolvedValue(null);

  const { result } = await renderHook(() => useCanCreateEvent());

  await waitFor(() => expect(mockGetToken).toHaveBeenCalled());
  expect(getCurrentUser).not.toHaveBeenCalled();
  expect(result.current).toBe(false);
});

test("n'écoute plus les retours dans l'app une fois l'écran quitté", async () => {
  mockCertified(true);
  const { result, unmount } = await renderHook(() => useCanCreateEvent());
  await waitFor(() => expect(result.current).toBe(true));

  await unmount();

  expect(removeListener).toHaveBeenCalled();
});
