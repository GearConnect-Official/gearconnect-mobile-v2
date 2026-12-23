import { ENV } from '@/config/env';
import type { FollowCounts, FollowListKind, FollowListPage } from '@/types/follow.types';

const BASE = ENV.apiUrl;

/** Chemin de chaque liste dans l'API. */
const LIST_PATHS: Record<FollowListKind, string> = {
  followers: 'followers',
  following: 'follows',
};

/** Récupère une page des abonnés ou abonnements de `userId`, filtrée par `query` (pseudo ou nom), du plus récent au plus ancien (GET /users/:id/followers ou /follows). */
export async function getFollowList(
  userId: number,
  list: FollowListKind,
  page: number,
  token: string,
  query = '',
): Promise<FollowListPage> {
  const filter = query ? `&query=${encodeURIComponent(query)}` : '';
  const res = await fetch(
    `${BASE}/users/${userId}/${LIST_PATHS[list]}?details=true&page=${page}${filter}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  if (res.status === 404) {
    throw new Error("Ce compte n'est plus disponible.");
  }
  if (!res.ok) {
    throw new Error('Impossible de charger la liste.');
  }
  const data = await res.json();
  return { users: data.users, nextPage: data.pagination.hasMore ? page + 1 : null };
}

/**
 * S'abonne à `followingId` (POST /users/follow) et renvoie ses compteurs à jour.
 * `followerId` doit être l'utilisateur connecté (sinon 403 côté API).
 */
export async function followUser(
  followerId: number,
  followingId: number,
  token: string,
): Promise<FollowCounts> {
  const res = await fetch(`${BASE}/users/follow`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ followerId, followingId }),
  });
  if (res.status === 429) {
    throw new Error('Trop de requêtes, réessaie plus tard.');
  }
  if (!res.ok) {
    throw new Error('Impossible de suivre ce profil.');
  }
  const data = await res.json();
  return {
    followersCount: data.followersCount,
    followingCount: data.followingCount,
  };
}

/** Se désabonne de `followingId` (POST /users/unfollow) et renvoie ses compteurs à jour. */
export async function unfollowUser(
  followerId: number,
  followingId: number,
  token: string,
): Promise<FollowCounts> {
  const res = await fetch(`${BASE}/users/unfollow`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ followerId, followingId }),
  });
  if (res.status === 429) {
    throw new Error('Trop de requêtes, réessaie plus tard.');
  }
  if (!res.ok) {
    throw new Error('Impossible de ne plus suivre ce profil.');
  }
  const data = await res.json();
  return {
    followersCount: data.followersCount,
    followingCount: data.followingCount,
  };
}
