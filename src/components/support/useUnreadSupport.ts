import { useAuth } from '@clerk/expo';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { AppState } from 'react-native';
import { getMyTickets } from '@/services/api/supportService';

/** Indique si une réponse du support attend d'être lue. */
export function useUnreadSupport(): boolean {
  const { getToken } = useAuth();
  const [unread, setUnread] = useState(false);

  // Relu à chaque retour sur l'écran ou dans l'app : une réponse a pu arriver, ou être lue, entre-temps.
  useFocusEffect(
    // biome-ignore lint/correctness/useExhaustiveDependencies: `getToken` change de référence à chaque render.
    useCallback(() => {
      let cancelled = false;
      async function load() {
        try {
          const token = await getToken();
          if (!token) return;
          const tickets = await getMyTickets(token);
          if (!cancelled) setUnread(tickets.some((ticket) => ticket.unread));
        } catch {
          // Simple indicateur : on garde le dernier état connu plutôt que d'afficher une erreur.
        }
      }
      load();
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') load();
      });
      return () => {
        cancelled = true;
        subscription.remove();
      };
    }, []),
  );

  return unread;
}
