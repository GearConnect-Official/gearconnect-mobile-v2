import { ENV } from '@/config/env';
import type { FollowCounts } from '@/types/follow.types';

const BASE = ENV.apiUrl;

/**
 * Appel commun à /users/follow et /users/unfollow : traduit les échecs en messages
 * lisibles (réseau coupé, limite de débit, autre erreur) et renvoie les compteurs.
 */
async function postFollow(
  path: '/users/follow' | '/users/unfollow',
  followerId: number,
  followingId: number,
  token: string,
  errorMessage: string,
): Promise<FollowCounts> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ followerId, followingId }),
    });
  } catch {
    // fetch ne lève une erreur que si le serveur est injoignable (pas de réseau, API coupée).
    throw new Error('Pas de connexion. Vérifie ton réseau et réessaie.');
  }
  if (res.status === 429) {
    throw new Error(
      'Tu t’es abonné à beaucoup de comptes d’un coup. Attends une minute et réessaie.',
    );
  }
  if (!res.ok) {
    throw new Error(errorMessage);
  }
  const data = await res.json();
  return {
    followersCount: data.followersCount,
    followingCount: data.followingCount,
  };
}

/**
 * S'abonne à `followingId` (POST /users/follow) et renvoie ses compteurs à jour.
 * `followerId` doit être l'utilisateur connecté (sinon 403 côté API).
 */
export function followUser(
  followerId: number,
  followingId: number,
  token: string,
): Promise<FollowCounts> {
  return postFollow(
    '/users/follow',
    followerId,
    followingId,
    token,
    'L’abonnement n’a pas pu être enregistré. Réessaie.',
  );
}

/** Se désabonne de `followingId` (POST /users/unfollow) et renvoie ses compteurs à jour. */
export function unfollowUser(
  followerId: number,
  followingId: number,
  token: string,
): Promise<FollowCounts> {
  return postFollow(
    '/users/unfollow',
    followerId,
    followingId,
    token,
    'Le désabonnement n’a pas pu être enregistré. Réessaie.',
  );
}
