import { useAuth } from '@clerk/expo';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { getAllEvents } from '@/services/api/eventService';
import type { Event } from '@/types/event.types';
import { keepUpcoming, sortByDate } from '@/utils/eventUtils';

export function useEvents() {
  const { getToken } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Chargé une seule fois au montage : `getToken` change de référence à chaque render.
  // biome-ignore lint/correctness/useExhaustiveDependencies: chargement unique au montage, getToken est volontairement exclu.
  useEffect(() => {
    async function fetchEvents() {
      try {
        const token = await getToken();
        const data = await getAllEvents(token);
        setEvents(sortByDate(keepUpcoming(data)));
      } catch (e) {
        Alert.alert(
          'Erreur',
          e instanceof Error ? e.message : 'Impossible de charger les événements.',
        );
      } finally {
        setIsLoading(false);
      }
    }
    fetchEvents();
  }, []);

  return { events, isLoading };
}
