import { useAuth } from '@clerk/expo';
import { useEffect, useState } from 'react';
import { getAllEvents } from '@/services/api/eventService';
import type { Event } from '@/types/event.types';

export function useEvents() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { getToken } = useAuth();

  useEffect(() => {
    async function fetchEvents() {
      const token = await getToken();
      if (!token) {
        setIsLoading(false);
        return;
      }
      const data = await getAllEvents(token);
      setEvents(data);
      setIsLoading(false);
    }
    fetchEvents();
  }, [getToken]);

  return { events, isLoading };
}
