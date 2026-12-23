import { useAuth } from '@clerk/expo';
import { useEffect, useState } from 'react';
import { searchUsers } from '@/services/api/userService';
import type { UserSearchResult } from '@/types/user.types';
import { toErrorMessage } from '@/utils/errorUtils';

/** En dessous, l'API refuse la recherche. */
const MIN_QUERY_LENGTH = 2;
/** Attente après la dernière frappe, pour ne pas appeler l'API à chaque lettre. */
const DEBOUNCE_MS = 300;
const MAX_RESULTS = 30;

/** Recherche de membres par pseudo ou nom, lancée pendant la saisie. */
export function useUserSearch() {
  const { getToken } = useAuth();
  const [query, setQuery] = useState('');
  /** null : aucune recherche terminée pour la saisie en cours. */
  const [results, setResults] = useState<UserSearchResult[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const term = query.trim();

  // biome-ignore lint/correctness/useExhaustiveDependencies: `getToken` change de référence à chaque render ; `attempt` relance la même recherche.
  useEffect(() => {
    setError(null);
    if (term.length < MIN_QUERY_LENGTH) {
      setResults(null);
      setSearching(false);
      return;
    }
    // Une réponse en retard ne doit pas remplacer celle d'une saisie plus récente.
    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const token = await getToken();
        if (!token) throw new Error('Session expirée, reconnecte-toi.');
        const users = await searchUsers(term, token, MAX_RESULTS);
        if (!cancelled) setResults(users);
      } catch (e) {
        if (cancelled) return;
        setResults(null);
        setError(toErrorMessage(e, 'Impossible de rechercher des membres.'));
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [term, attempt]);

  const retry = () => setAttempt((n) => n + 1);

  return { query, setQuery, results, searching, error, retry };
}
