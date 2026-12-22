import { useAuth } from '@clerk/expo';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import {
  getEventById,
  getEventTags,
  getRelatedProducts,
  joinEvent,
} from '@/services/api/eventService';
import type { Event, EventTag, RelatedProduct } from '@/types/event.types';

export function useEventDetail(id: string) {
  const [event, setEvent] = useState<Event | null>(null);
  const [tags, setTags] = useState<EventTag[]>([]);
  const [products, setProducts] = useState<RelatedProduct[]>([]);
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
        // En parallèle : si les tags ou les produits échouent, le reste de l'événement s'affiche quand même.
        const [data, tagsResult, productsResult] = await Promise.allSettled([
          getEventById(id, token),
          getEventTags(id, token),
          getRelatedProducts(id, token),
        ]);
        if (data.status === 'rejected') throw data.reason;
        setEvent(data.value);
        if (tagsResult.status === 'fulfilled') setTags(tagsResult.value);
        if (productsResult.status === 'fulfilled') setProducts(productsResult.value);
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

  return { event, tags, products, isLoading, error, join, isJoining, isAlreadyJoined };
}
