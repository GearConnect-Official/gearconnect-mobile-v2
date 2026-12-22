/// <reference types="jest" />
import { act, renderHook } from '@testing-library/react-native';
import type { UserProfile } from '@/types/user.types';
import { useFollow } from './useFollow';

jest.mock('@clerk/expo', () => ({
  useAuth: () => ({ getToken: async () => 'tok' }),
}));

const mockFollowUser = jest.fn();
const mockUnfollowUser = jest.fn();
jest.mock('@/services/api/followService', () => ({
  followUser: (...args: unknown[]) => mockFollowUser(...args),
  unfollowUser: (...args: unknown[]) => mockUnfollowUser(...args),
}));

/** Profil affiché (id 42) ; l'utilisateur connecté est 7 dans tous les tests. */
function profile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: 42,
    username: 'bob',
    name: 'Bob',
    description: null,
    profilePicture: null,
    isVerify: false,
    isFollowing: false,
    followersCount: 10,
    followingCount: 2,
    ...overrides,
  };
}

type Props = { p: UserProfile | null; viewerId: number | null };

// Le profil passe par initialProps : une référence stable, comme le state de useProfile dans l'app
// (un nouvel objet à chaque rendu relancerait le useEffect de resynchronisation).
function renderFollow(p: UserProfile | null, viewerId: number | null = 7) {
  return renderHook(({ p, viewerId }: Props) => useFollow(p, viewerId), {
    initialProps: { p, viewerId },
  });
}

beforeEach(() => {
  mockFollowUser.mockReset();
  mockUnfollowUser.mockReset();
});

test('part de l’état du profil et se resynchronise quand le profil change', async () => {
  const { result, rerender } = await renderFollow(null);
  expect(result.current.isFollowing).toBe(false);
  expect(result.current.followersCount).toBe(0);

  await rerender({ p: profile({ isFollowing: true, followersCount: 5 }), viewerId: 7 });

  expect(result.current.isFollowing).toBe(true);
  expect(result.current.followersCount).toBe(5);
});

test('s’abonne avec (moi, le profil) et garde le nombre renvoyé par l’API', async () => {
  mockFollowUser.mockResolvedValue({ followersCount: 12, followingCount: 2 });
  const { result } = await renderFollow(profile());

  await act(async () => {
    await result.current.toggleFollow();
  });

  // followerId = moi (7), followingId = le profil affiché (42).
  expect(mockFollowUser).toHaveBeenCalledWith(7, 42, 'tok');
  expect(mockUnfollowUser).not.toHaveBeenCalled();
  expect(result.current.isFollowing).toBe(true);
  expect(result.current.followersCount).toBe(12);
  expect(result.current.pending).toBe(false);
});

test('se désabonne si le profil est déjà suivi', async () => {
  mockUnfollowUser.mockResolvedValue({ followersCount: 9, followingCount: 2 });
  const { result } = await renderFollow(profile({ isFollowing: true }));

  await act(async () => {
    await result.current.toggleFollow();
  });

  expect(mockUnfollowUser).toHaveBeenCalledWith(7, 42, 'tok');
  expect(mockFollowUser).not.toHaveBeenCalled();
  expect(result.current.isFollowing).toBe(false);
  expect(result.current.followersCount).toBe(9);
});

test('annule la mise à jour optimiste et expose l’erreur si l’API échoue', async () => {
  mockFollowUser.mockRejectedValue(new Error('Impossible de suivre ce profil.'));
  const { result } = await renderFollow(profile());

  await act(async () => {
    await result.current.toggleFollow();
  });

  expect(result.current.isFollowing).toBe(false);
  expect(result.current.followersCount).toBe(10);
  expect(result.current.error).toBe('Impossible de suivre ce profil.');
  expect(result.current.pending).toBe(false);
});

test('ne fait rien sans utilisateur connecté connu', async () => {
  const { result } = await renderFollow(profile(), null);

  await act(async () => {
    await result.current.toggleFollow();
  });

  expect(mockFollowUser).not.toHaveBeenCalled();
  expect(mockUnfollowUser).not.toHaveBeenCalled();
  expect(result.current.isFollowing).toBe(false);
});
