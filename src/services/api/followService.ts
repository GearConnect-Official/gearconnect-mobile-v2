import { ENV } from '@/config/env';
import type { FollowCounts } from '@/types/follow.types';

const BASE = ENV.apiUrl;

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
