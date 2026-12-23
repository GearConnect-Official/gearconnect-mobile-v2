/// <reference types="jest" />
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { AppState, type AppStateStatus } from 'react-native';
import { useUnreadSupport } from './useUnreadSupport';

const mockGetToken = jest.fn();
jest.mock('@clerk/expo', () => ({ useAuth: () => ({ getToken: mockGetToken }) }));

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

const mockGetMyTickets = jest.fn();
jest.mock('@/services/api/supportService', () => ({
  getMyTickets: (...args: unknown[]) => mockGetMyTickets(...args),
}));

let changeAppState: (state: AppStateStatus) => void = () => {};
const removeListener = jest.fn();

beforeEach(() => {
  removeListener.mockReset();
  mockGetToken.mockReset().mockResolvedValue('tok');
  mockGetMyTickets.mockReset().mockResolvedValue([{ unread: false }, { unread: true }]);
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, listener) => {
    changeAppState = listener;
    return { remove: removeListener };
  });
});

test('vrai dès qu’un ticket a une réponse non lue', async () => {
  const { result } = await renderHook(() => useUnreadSupport());
  await waitFor(() => expect(result.current).toBe(true));
});

test('faux sans réponse non lue', async () => {
  mockGetMyTickets.mockResolvedValue([{ unread: false }]);
  const { result } = await renderHook(() => useUnreadSupport());
  await waitFor(() => expect(mockGetMyTickets).toHaveBeenCalled());
  expect(result.current).toBe(false);
});

test('disparaît au retour sur l’écran, une fois la réponse lue', async () => {
  const { result } = await renderHook(() => useUnreadSupport());
  await waitFor(() => expect(result.current).toBe(true));

  mockGetMyTickets.mockResolvedValue([{ unread: false }]);
  await act(async () => refocus());

  expect(result.current).toBe(false);
});

test('se met à jour quand l’app revient au premier plan', async () => {
  mockGetMyTickets.mockResolvedValue([]);
  const { result } = await renderHook(() => useUnreadSupport());
  await waitFor(() => expect(mockGetMyTickets).toHaveBeenCalledTimes(1));

  mockGetMyTickets.mockResolvedValue([{ unread: true }]);
  await act(async () => changeAppState('active'));

  expect(result.current).toBe(true);
});

test('garde le dernier état connu si l’appel échoue', async () => {
  const { result } = await renderHook(() => useUnreadSupport());
  await waitFor(() => expect(result.current).toBe(true));

  mockGetMyTickets.mockRejectedValue(new Error('réseau'));
  await act(async () => refocus());

  expect(result.current).toBe(true);
});

test('arrête d’écouter l’app en quittant l’écran', async () => {
  const { unmount } = await renderHook(() => useUnreadSupport());
  await unmount();
  expect(removeListener).toHaveBeenCalled();
});
