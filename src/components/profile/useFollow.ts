import { useAuth } from '@clerk/expo';
import { useCallback, useEffect, useState } from 'react';
import { followUser, unfollowUser } from '@/services/api/followService';
import type { UserProfile } from '@/types/user.types';

/**
 * Abonnement de `viewerId` (utilisateur connecté) au profil affiché : état du bouton,
 * nombre d'abonnés et `toggleFollow` (mise à jour optimiste, annulée si l'API échoue).
 */
export function useFollow(profile: UserProfile | null, viewerId: number | null) {
  const [isFollowing, setIsFollowing] = useState(profile?.isFollowing ?? false);
  const [followersCount, setFollowersCount] = useState(profile?.followersCount ?? 0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // useState ne lit sa valeur initiale qu'une fois : on resynchronise quand le profil arrive ou est rechargé.
  useEffect(() => {
    setIsFollowing(profile?.isFollowing ?? false);
    setFollowersCount(profile?.followersCount ?? 0);
  }, [profile]);

  const { getToken } = useAuth();

  const toggleFollow = useCallback(async () => {
    if (!profile || viewerId == null || pending) return;
    const wasFollowed = isFollowing;
    const followsCount = followersCount;
    setIsFollowing(!wasFollowed);
    setFollowersCount(followsCount + (wasFollowed ? -1 : 1));
    setPending(true);
    setError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error('Session expirée, reconnecte-toi.');
      const action = wasFollowed ? unfollowUser : followUser;
      const counts = await action(viewerId, profile.id, token);
      // Le nombre renvoyé par l'API fait foi (d'autres ont pu s'abonner entre-temps).
      setFollowersCount(counts.followersCount);
    } catch (err) {
      setIsFollowing(wasFollowed);
      setFollowersCount(followsCount);
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setPending(false);
    }
  }, [profile, viewerId, isFollowing, followersCount, pending, getToken]);

  return {
    isFollowing,
    followersCount,
    toggleFollow,
    pending,
    error,
  };
}
