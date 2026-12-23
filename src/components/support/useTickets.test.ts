/// <reference types="jest" />
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useTickets } from './useTickets';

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

const ticket = {
  id: 4,
  title: 'Bug',
  status: 'OPEN',
  lastMessage: 'Ça plante',
  updatedAt: '2026-12-22T10:00:00.000Z',
  unread: false,
};

beforeEach(() => {
  mockGetToken.mockReset().mockResolvedValue('tok');
  mockGetMyTickets.mockReset().mockResolvedValue([ticket]);
});

test('charge mes tickets à l’ouverture', async () => {
  const { result } = await renderHook(() => useTickets());
  await waitFor(() => expect(result.current.loading).toBe(false));

  expect(mockGetMyTickets).toHaveBeenCalledWith('tok');
  expect(result.current.tickets).toEqual([ticket]);
});

test('recharge au retour sur l’écran (ex. après un nouveau ticket)', async () => {
  const { result } = await renderHook(() => useTickets());
  await waitFor(() => expect(result.current.loading).toBe(false));

  mockGetMyTickets.mockResolvedValue([{ ...ticket, id: 5 }, ticket]);
  await act(async () => refocus());

  expect(result.current.tickets.map((t) => t.id)).toEqual([5, 4]);
});

test('garde la liste affichée si le rafraîchissement échoue', async () => {
  const { result } = await renderHook(() => useTickets());
  await waitFor(() => expect(result.current.loading).toBe(false));

  mockGetMyTickets.mockRejectedValue(new Error('Impossible de charger tes tickets.'));
  await act(async () => result.current.refresh());

  expect(result.current.tickets).toEqual([ticket]);
  expect(result.current.error).toBe('Impossible de charger tes tickets.');
  expect(result.current.refreshing).toBe(false);
});

test('session expirée : erreur sans appeler l’API', async () => {
  mockGetToken.mockResolvedValue(null);
  const { result } = await renderHook(() => useTickets());
  await waitFor(() => expect(result.current.loading).toBe(false));

  expect(mockGetMyTickets).not.toHaveBeenCalled();
  expect(result.current.error).toBe('Session expirée, reconnecte-toi.');
});
