import { useAuth } from '@clerk/expo';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { getMyTickets } from '@/services/api/supportService';
import type { SupportTicket } from '@/types/support.types';
import { toErrorMessage } from '@/utils/errorUtils';

/** Charge mes tickets de support, à l'ouverture et à chaque retour sur l'écran. */
export function useTickets() {
  const { getToken } = useAuth();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error('Session expirée, reconnecte-toi.');
      setTickets(await getMyTickets(token));
    } catch (e) {
      setError(toErrorMessage(e, 'Erreur de chargement.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Au retour, un ticket vient peut-être d'être créé ou de recevoir une réponse.
  useFocusEffect(
    // biome-ignore lint/correctness/useExhaustiveDependencies: `getToken` change de référence à chaque render.
    useCallback(() => {
      load();
    }, []),
  );

  const refresh = () => {
    setRefreshing(true);
    load();
  };

  return { tickets, loading, refreshing, error, refresh };
}
