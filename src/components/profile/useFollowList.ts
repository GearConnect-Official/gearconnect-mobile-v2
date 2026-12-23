import { useAuth } from '@clerk/expo';
import { useEffect, useRef, useState } from 'react';
import { getFollowList } from '@/services/api/followService';
import type { FollowListKind } from '@/types/follow.types';
import type { UserSearchResult } from '@/types/user.types';
import { toErrorMessage } from '@/utils/errorUtils';

/** Charge les abonnés ou les abonnements de `userId`, page par page. */
export function useFollowList(userId: number, list: FollowListKind) {
  const { getToken } = useAuth();
  const [users, setUsers] = useState<UserSearchResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nextPageRef = useRef<number | null>(1);
  const busyRef = useRef(false);

  const load = async (page: number) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error('Session expirée, reconnecte-toi.');
      const result = await getFollowList(userId, list, page, token);
      nextPageRef.current = result.nextPage;
      setUsers((prev) => {
        if (page === 1) return result.users;
        // Un abonnement survenu entre deux pages décale la liste : on écarte les doublons.
        const seen = new Set(prev.map((user) => user.id));
        return [...prev, ...result.users.filter((user) => !seen.has(user.id))];
      });
    } catch (e) {
      setError(toErrorMessage(e, 'Erreur de chargement.'));
    } finally {
      busyRef.current = false;
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: chargement unique, l'écran est recréé pour une autre liste.
  useEffect(() => {
    load(1);
  }, []);

  const refresh = () => {
    if (busyRef.current) return;
    setRefreshing(true);
    load(1);
  };

  const loadMore = () => {
    if (busyRef.current || nextPageRef.current === null) return;
    setLoadingMore(true);
    load(nextPageRef.current);
  };

  return { users, loading, refreshing, loadingMore, error, refresh, loadMore };
}
