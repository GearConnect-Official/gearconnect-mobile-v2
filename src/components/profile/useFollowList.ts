import { useAuth } from '@clerk/expo';
import { useEffect, useRef, useState } from 'react';
import { getFollowList } from '@/services/api/followService';
import type { FollowListKind } from '@/types/follow.types';
import type { UserSearchResult } from '@/types/user.types';
import { toErrorMessage } from '@/utils/errorUtils';

/** Attente après la dernière frappe, pour ne pas appeler l'API à chaque lettre. */
const DEBOUNCE_MS = 300;

/** Charge les abonnés ou les abonnements de `userId`, page par page, avec une recherche par pseudo ou nom. */
export function useFollowList(userId: number, list: FollowListKind) {
  const { getToken } = useAuth();
  const [users, setUsers] = useState<UserSearchResult[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nextPageRef = useRef<number | null>(null);
  const busyRef = useRef(false);
  /** Numéro du dernier chargement : la réponse d'un chargement remplacé est ignorée. */
  const requestRef = useRef(0);
  const firstLoadRef = useRef(true);

  const term = query.trim();

  const load = async (page: number) => {
    requestRef.current += 1;
    const request = requestRef.current;
    busyRef.current = true;
    setError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error('Session expirée, reconnecte-toi.');
      const result = await getFollowList(userId, list, page, token, term);
      if (request !== requestRef.current) return;
      nextPageRef.current = result.nextPage;
      setUsers((prev) => {
        if (page === 1) return result.users;
        // Un abonnement survenu entre deux pages décale la liste : on écarte les doublons.
        const seen = new Set(prev.map((user) => user.id));
        return [...prev, ...result.users.filter((user) => !seen.has(user.id))];
      });
    } catch (e) {
      if (request === requestRef.current) setError(toErrorMessage(e, 'Erreur de chargement.'));
    } finally {
      if (request === requestRef.current) {
        busyRef.current = false;
        setLoading(false);
        setSearching(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: recharge seulement quand la recherche change, l'écran est recréé pour une autre liste.
  useEffect(() => {
    if (firstLoadRef.current) {
      firstLoadRef.current = false;
      load(1);
      return;
    }
    // Les pages en cours ou à venir concernent l'ancienne recherche : on les abandonne.
    requestRef.current += 1;
    busyRef.current = false;
    nextPageRef.current = null;
    setLoadingMore(false);
    setRefreshing(false);
    setSearching(true);
    const timer = setTimeout(() => load(1), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [term]);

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

  return {
    users,
    query,
    setQuery,
    loading,
    searching,
    refreshing,
    loadingMore,
    error,
    refresh,
    loadMore,
  };
}
