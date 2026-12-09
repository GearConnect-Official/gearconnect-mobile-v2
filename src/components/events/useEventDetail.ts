import { useAuth } from '@clerk/expo';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { getEventById, joinEvent } from '@/services/api/eventService';
import { getCurrentUser } from '@/services/api/postService';
import type { Event } from '@/types/event.types';

const SESSION_EXPIRED = 'Session expirée, reconnecte-toi.';

export function useEventDetail(id: string) {
  const { getToken } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isJoining, setIsJoining] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const isAlreadyJoined =
    currentUserId !== null ? (event?.participantIds?.includes(currentUserId) ?? false) : false;

  // Rechargé seulement quand `id` change : `getToken` change de référence à chaque render.
  // biome-ignore lint/correctness/useExhaustiveDependencies: getToken volontairement exclu (sinon boucle de rechargement).
  useEffect(() => {
    async function fetchEvent() {
      setIsLoading(true);
      setError(null);
      try {
        const token = await getToken();
        if (!token) throw new Error(SESSION_EXPIRED);
        const me = await getCurrentUser(token);
        setCurrentUserId(me.id);
        const data = await getEventById(id, token);
        setEvent(data);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Impossible de charger l'événement.");
      } finally {
        setIsLoading(false);
      }
    }
    fetchEvent();
  }, [id]);

  async function join() {
    setIsJoining(true);
    try {
      const token = await getToken();
      if (!token) throw new Error(SESSION_EXPIRED);
      await joinEvent(id, token);
      setEvent((prev) =>
        prev && currentUserId
          ? { ...prev, participantIds: [...(prev.participantIds ?? []), currentUserId] }
          : prev,
      );
    } catch (e) {
      Alert.alert(
        'Erreur',
        e instanceof Error ? e.message : "Impossible de rejoindre l'événement.",
      );
    } finally {
      setIsJoining(false);
    }
  }

  return { event, isLoading, error, join, isJoining, isAlreadyJoined };
}
