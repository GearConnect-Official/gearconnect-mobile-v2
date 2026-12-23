/// <reference types="jest" />
import { act, renderHook } from '@testing-library/react-native';
import { useUserSearch } from './useUserSearch';

const mockGetToken = jest.fn();
jest.mock('@clerk/expo', () => ({ useAuth: () => ({ getToken: mockGetToken }) }));

const mockSearchUsers = jest.fn();
jest.mock('@/services/api/userService', () => ({
  searchUsers: (...args: unknown[]) => mockSearchUsers(...args),
}));

const bob = { id: 2, username: 'bob', name: 'Bob', profilePicture: null, isVerify: false };
const bea = { ...bob, id: 3, username: 'bea' };

beforeEach(() => {
  jest.useFakeTimers();
  mockGetToken.mockReset().mockResolvedValue('tok');
  mockSearchUsers.mockReset().mockResolvedValue([bob]);
});
afterEach(() => jest.useRealTimers());

const wait = (ms: number) => act(async () => jest.advanceTimersByTimeAsync(ms));

test('attend la fin de la saisie et cherche une seule fois, sans les espaces', async () => {
  const { result } = await renderHook(() => useUserSearch());

  await act(async () => result.current.setQuery('bo'));
  await wait(100);
  await act(async () => result.current.setQuery(' bob '));
  expect(result.current.searching).toBe(true);
  await wait(300);

  expect(mockSearchUsers).toHaveBeenCalledTimes(1);
  expect(mockSearchUsers).toHaveBeenCalledWith('bob', 'tok', 30);
  expect(result.current.results).toEqual([bob]);
  expect(result.current.searching).toBe(false);
});

test('moins de 2 caractères : pas d’appel, résultats vidés', async () => {
  const { result } = await renderHook(() => useUserSearch());
  await act(async () => result.current.setQuery('bob'));
  await wait(300);
  mockSearchUsers.mockClear();

  await act(async () => result.current.setQuery('b '));
  await wait(300);

  expect(mockSearchUsers).not.toHaveBeenCalled();
  expect(result.current.results).toBeNull();
});

test('ignore une réponse arrivée après une saisie plus récente', async () => {
  let answerFirst: (users: unknown[]) => void = () => {};
  mockSearchUsers.mockImplementationOnce(
    () =>
      new Promise((resolve) => {
        answerFirst = resolve;
      }),
  );
  const { result } = await renderHook(() => useUserSearch());
  await act(async () => result.current.setQuery('bob'));
  await wait(300);

  mockSearchUsers.mockResolvedValue([bea]);
  await act(async () => result.current.setQuery('bea'));
  await wait(300);
  await act(async () => answerFirst([bob]));

  expect(result.current.results).toEqual([bea]);
});

test('erreur affichée, puis nouvel essai avec la même saisie', async () => {
  mockSearchUsers.mockRejectedValueOnce(new Error('Impossible de rechercher des membres.'));
  const { result } = await renderHook(() => useUserSearch());
  await act(async () => result.current.setQuery('bob'));
  await wait(300);
  expect(result.current.error).toBe('Impossible de rechercher des membres.');

  await act(async () => result.current.retry());
  await wait(300);

  expect(result.current.error).toBeNull();
  expect(result.current.results).toEqual([bob]);
});
