/// <reference types="jest" />
import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useFollowList } from './useFollowList';

const mockGetToken = jest.fn();
jest.mock('@clerk/expo', () => ({ useAuth: () => ({ getToken: mockGetToken }) }));

const mockGetFollowList = jest.fn();
jest.mock('@/services/api/followService', () => ({
  getFollowList: (...args: unknown[]) => mockGetFollowList(...args),
}));

const user = (id: number) => ({
  id,
  username: `u${id}`,
  name: null,
  profilePicture: null,
  isVerify: false,
});

beforeEach(() => {
  mockGetToken.mockReset().mockResolvedValue('tok');
  mockGetFollowList.mockReset().mockResolvedValue({ users: [user(1), user(2)], nextPage: 2 });
});

async function renderLoaded() {
  const view = await renderHook(() => useFollowList(42, 'followers'));
  await waitFor(() => expect(view.result.current.loading).toBe(false));
  return view;
}
const ids = (users: { id: number }[]) => users.map((u) => u.id);

test('charge la première page du profil', async () => {
  const { result } = await renderLoaded();
  expect(mockGetFollowList).toHaveBeenCalledWith(42, 'followers', 1, 'tok');
  expect(ids(result.current.users)).toEqual([1, 2]);
});

test('ajoute la page suivante sans doublon, puis s’arrête à la dernière', async () => {
  const { result } = await renderLoaded();
  mockGetFollowList.mockResolvedValue({ users: [user(2), user(3)], nextPage: null });

  await act(async () => result.current.loadMore());
  expect(mockGetFollowList).toHaveBeenLastCalledWith(42, 'followers', 2, 'tok');
  expect(ids(result.current.users)).toEqual([1, 2, 3]);

  await act(async () => result.current.loadMore());
  expect(mockGetFollowList).toHaveBeenCalledTimes(2);
});

test('rafraîchir repart de la première page', async () => {
  const { result } = await renderLoaded();
  mockGetFollowList.mockResolvedValue({ users: [user(9)], nextPage: null });

  await act(async () => result.current.refresh());

  expect(ids(result.current.users)).toEqual([9]);
  expect(result.current.refreshing).toBe(false);
});

test('erreur exposée, liste déjà chargée conservée', async () => {
  const { result } = await renderLoaded();
  mockGetFollowList.mockRejectedValue(new Error('Impossible de charger la liste.'));

  await act(async () => result.current.loadMore());

  expect(result.current.error).toBe('Impossible de charger la liste.');
  expect(ids(result.current.users)).toEqual([1, 2]);
  expect(result.current.loadingMore).toBe(false);
});
