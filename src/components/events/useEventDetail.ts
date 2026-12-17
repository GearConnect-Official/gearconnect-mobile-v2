import { useAuth } from '@clerk/expo';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { getEventById, joinEvent } from '@/services/api/eventService';
import type { Event } from '@/types/event.types';

export function useEventDetail(id: string) {
  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { getToken } = useAuth();
  const isAlreadyJoined = event?.isParticipant ?? false;

  // Rechargé seulement quand `id` change : `getToken` change de référence à chaque render.
  // biome-ignore lint/correctness/useExhaustiveDependencies: getToken volontairement exclu (sinon boucle de rechargement).
  useEffect(() => {
    async function fetchEvent() {
      try {
        const token = await getToken();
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
    const token = await getToken();
    if (!token) return;
    setIsJoining(true);
    try {
      await joinEvent(id, token);
      setEvent((prev) =>
        prev
          ? { ...prev, isParticipant: true, participantsCount: prev.participantsCount + 1 }
          : prev,
      );
    } catch (e) {
      Alert.alert('Échec', e instanceof Error ? e.message : "Impossible de rejoindre l'événement.");
    } finally {
      setIsJoining(false);
    }
  }

  return { event, isLoading, error, join, isJoining, isAlreadyJoined };
}
