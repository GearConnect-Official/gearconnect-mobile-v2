import { ENV } from '@/config/env';
import type {
  CreateEventInput,
  Event,
  EventMediaInput,
  EventReview,
  EventTag,
  RelatedProduct,
  RelatedProductInput,
  Tag,
} from '@/types/event.types';
import { apiErrorMessage } from '@/utils/errorUtils';
import { toFormFile } from '@/utils/uploadUtils';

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

/** Quitte un événement (POST /events/:id/leave) ; le back prend l'utilisateur du token. */
export async function leaveEvent(id: string, token: string): Promise<void> {
  const res = await fetch(`${BASE}/events/${id}/leave`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error("Impossible de quitter l'événement.");
  }
}

/** Liste les avis d'un événement (GET /reviews/event/:eventId). */
export async function getEventReviews(
  eventId: string,
  token: string | null,
): Promise<EventReview[]> {
  const res = await fetch(`${BASE}/reviews/event/${eventId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error("Impossible de récupérer les avis de l'événement.");
  }
  return res.json();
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

/** Envoie le logo et les images d'un événement (POST /events/:id/media, multipart). */
export async function uploadEventMedia(
  eventId: number,
  media: EventMediaInput,
  token: string,
): Promise<void> {
  const form = new FormData();
  if (media.logo) form.append('logo', await toFormFile(media.logo));
  for (const image of media.images) {
    form.append('images', await toFormFile(image));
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
