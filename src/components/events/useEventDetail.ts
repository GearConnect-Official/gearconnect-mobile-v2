import { useAuth } from '@clerk/expo';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import {
  getEventById,
  getEventReviews,
  getEventTags,
  getRelatedProducts,
  joinEvent,
  leaveEvent,
} from '@/services/api/eventService';
import type { Event, EventReview, EventTag, RelatedProduct } from '@/types/event.types';

export function useEventDetail(id: string) {
  const [event, setEvent] = useState<Event | null>(null);
  const [tags, setTags] = useState<EventTag[]>([]);
  const [products, setProducts] = useState<RelatedProduct[]>([]);
  const [reviews, setReviews] = useState<EventReview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isJoining, setIsJoining] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { getToken } = useAuth();
  const isAlreadyJoined = event?.isParticipant ?? false;

  // Rechargé seulement quand `id` change : `getToken` change de référence à chaque render.
  // biome-ignore lint/correctness/useExhaustiveDependencies: getToken volontairement exclu (sinon boucle de rechargement).
  useEffect(() => {
    async function fetchEvent() {
      try {
        const token = await getToken();
        // En parallèle : si les tags, les produits ou les avis échouent, le reste de l'événement s'affiche quand même.
        const [data, tagsResult, productsResult, reviewsResult] = await Promise.allSettled([
          getEventById(id, token),
          getEventTags(id, token),
          getRelatedProducts(id, token),
          getEventReviews(id, token),
        ]);
        if (data.status === 'rejected') throw data.reason;
        setEvent(data.value);
        if (tagsResult.status === 'fulfilled') setTags(tagsResult.value);
        if (productsResult.status === 'fulfilled') setProducts(productsResult.value);
        if (reviewsResult.status === 'fulfilled') setReviews(reviewsResult.value);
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

  async function leave() {
    const token = await getToken();
    if (!token) return;
    setIsLeaving(true);
    try {
      await leaveEvent(id, token);
      setEvent((prev) =>
        prev
          ? {
              ...prev,
              isParticipant: false,
              participantsCount: Math.max(0, prev.participantsCount - 1),
            }
          : prev,
      );
    } catch (e) {
      Alert.alert('Échec', e instanceof Error ? e.message : "Impossible de quitter l'événement.");
    } finally {
      setIsLeaving(false);
    }
  }

  /** Demande confirmation avant de quitter l'événement. */
  function confirmLeave() {
    Alert.alert("Quitter l'événement", 'Voulez-vous vraiment vous désinscrire ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Quitter', style: 'destructive', onPress: leave },
    ]);
  }

  return {
    event,
    tags,
    products,
    reviews,
    isLoading,
    error,
    join,
    isJoining,
    confirmLeave,
    isLeaving,
    isAlreadyJoined,
  };
}
