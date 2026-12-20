import { File } from 'expo-file-system';
import { ENV } from '@/config/env';
import type {
  CreateEventInput,
  Event,
  EventMediaInput,
  EventTag,
  RelatedProduct,
  RelatedProductInput,
  Tag,
} from '@/types/event.types';
import type { SelectedMedia } from '@/types/post.types';

const BASE = ENV.apiUrl;

export async function getEventsNearby(
  latitude: number,
  longitude: number,
  radiusKm: number,
  token: string | null,
): Promise<Event[]> {
  const res = await fetch(
    `${BASE}/events/nearby?lat=${latitude}&lng=${longitude}&radius=${radiusKm}`,
    { headers: { Authorization: `Bearer ${token}` } },
  );
  if (!res.ok) {
    throw new Error('Impossible de récupérer les événements.');
  }
  return res.json();
}

export async function getAllEvents(token: string | null): Promise<Event[]> {
  const res = await fetch(`${BASE}/events`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) {
    throw new Error('Impossible de récupérer les événements.');
  }
  return res.json();
}

export async function getEventById(id: string, token: string | null): Promise<Event> {
  const res = await fetch(`${BASE}/events/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) {
    throw new Error("Cet événement n'est plus disponible.");
  }
  if (!res.ok) {
    throw new Error("Impossible de récupérer l'événement.");
  }
  return res.json();
}

/** Liste les tags d'un événement (GET /event-tags/event/:eventId). */
export async function getEventTags(eventId: string, token: string | null): Promise<EventTag[]> {
  const res = await fetch(`${BASE}/event-tags/event/${eventId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error("Impossible de récupérer les tags de l'événement.");
  }
  return res.json();
}

/** Liste les produits liés à un événement (GET /related-products/event/:eventId). */
export async function getRelatedProducts(
  eventId: string,
  token: string | null,
): Promise<RelatedProduct[]> {
  const res = await fetch(`${BASE}/related-products/event/${eventId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error("Impossible de récupérer les produits de l'événement.");
  }
  return res.json();
}

export async function joinEvent(id: string, token: string): Promise<void> {
  const res = await fetch(`${BASE}/events/${id}/join`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error("Impossible de rejoindre l'événement.");
  }
}

/** Lit le message d'erreur `{ error }` du back, ou renvoie le message par défaut. */
async function apiErrorMessage(res: Response, fallback: string): Promise<string> {
  const body = await res.json().catch(() => null);
  return body?.error ?? fallback;
}

/** Crée un événement (POST /events) ; le back remplit le créateur à partir du token. */
export async function createEvent(data: CreateEventInput, token: string): Promise<Event> {
  const res = await fetch(`${BASE}/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    throw new Error(await apiErrorMessage(res, "Impossible de créer l'événement."));
  }
  return res.json();
}

/** Liste les tags existants (GET /tags). */
export async function getTags(token: string): Promise<Tag[]> {
  const res = await fetch(`${BASE}/tags`, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) {
    throw new Error('Impossible de récupérer les tags.');
  }
  return res.json();
}

/** Crée un nouveau tag (POST /tags). */
export async function createTag(name: string, token: string): Promise<Tag> {
  const res = await fetch(`${BASE}/tags`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ name }),
  });
  if (!res.ok) {
    throw new Error(await apiErrorMessage(res, 'Impossible de créer le tag.'));
  }
  return res.json();
}

/** Rattache un tag à un événement (POST /event-tags). */
export async function addEventTag(eventId: number, tagId: number, token: string): Promise<void> {
  const res = await fetch(`${BASE}/event-tags`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ eventId, tagId }),
  });
  if (!res.ok) {
    throw new Error(await apiErrorMessage(res, "Impossible de rattacher le tag à l'événement."));
  }
}

/** Crée un produit lié à un événement (POST /related-products). */
export async function createRelatedProduct(
  data: RelatedProductInput,
  token: string,
): Promise<void> {
  const res = await fetch(`${BASE}/related-products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    throw new Error(await apiErrorMessage(res, 'Impossible de créer le produit.'));
  }
}

/**
 * Depuis Expo SDK 58, le `fetch` global est `expo/fetch`, qui refuse les objets
 * RN `{ uri, name, type }` dans un FormData : on passe un `File` d'expo-file-system.
 */
function toFormFile(media: SelectedMedia): Blob {
  return new File(media.uri) as unknown as Blob;
}

/** Envoie le logo et les images d'un événement (POST /events/:id/media, multipart). */
export async function uploadEventMedia(
  eventId: number,
  media: EventMediaInput,
  token: string,
): Promise<void> {
  const form = new FormData();
  if (media.logo) form.append('logo', toFormFile(media.logo));
  for (const image of media.images) {
    form.append('images', toFormFile(image));
  }

  const res = await fetch(`${BASE}/events/${eventId}/media`, {
    method: 'POST',
    // Pas de Content-Type manuel : fetch ajoute le boundary multipart lui-même.
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  if (!res.ok) {
    throw new Error(await apiErrorMessage(res, "Impossible d'envoyer le logo et les images."));
  }
}
