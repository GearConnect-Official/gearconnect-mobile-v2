import type { SelectedMedia } from '@/types/post.types';

export type Event = {
  id: number;
  name: string;
  description: string | null;
  location: string;
  latitude: number | null;
  longitude: number | null;
  date: string;
  participantsCount: number;
  /** Renseigné par GET /events/:id uniquement. */
  isParticipant?: boolean;
  /** Vrai si la date est passée (GET /events/:id). */
  finished?: boolean;
  logo?: string | null;
  images?: string[];
  website?: string | null;
  urlTicket?: string | null;
  /** Noms séparés par des virgules. */
  sponsors?: string | null;
  organizers?: EventOrganizer[];
  creator?: EventCreator;
};

/** Créateur d'un événement, tel que renvoyé par GET /events/:id. */
export interface EventCreator {
  id: number;
  name: string | null;
  username: string;
  profilePicture: string | null;
  isVerify: boolean;
}

/** Tag rattaché à un événement (GET /event-tags/event/:eventId). */
export interface EventTag {
  id: number;
  eventId: number;
  tagId: number;
  tag: Tag;
}

/** Produit lié à un événement (GET /related-products/event/:eventId). */
export interface RelatedProduct {
  id: number;
  name: string;
  price: number;
  link: string;
  eventId: number;
}

/** Avis laissé sur un événement (GET /reviews/event/:eventId). */
export interface EventReview {
  eventId: number;
  userId: number;
  note: number;
  description: string;
  user: { id: number; name: string | null; username: string };
}

/** Organisateur d'un événement : un membre (userId) ou un nom libre (userId: null). */
export interface EventOrganizer {
  userId: number | null;
  name: string;
}

/** Tag existant (GET /tags). */
export interface Tag {
  id: number;
  name: string;
  createdAt: string;
}

/** Produit lié, tel qu'envoyé à POST /related-products. */
export interface RelatedProductInput {
  name: string;
  price: number;
  link: string;
  eventId: number;
}

/** Données envoyées à POST /events (creatorId et finished sont gérés par le back). */
export interface CreateEventInput {
  name: string;
  /** ISO 8601. */
  date: string;
  location: string;
  latitude: number;
  longitude: number;
  description?: string;
  website?: string;
  urlTicket?: string;
  organizers?: EventOrganizer[];
  /** Noms séparés par des virgules. */
  sponsors?: string;
}

/** Logo et images choisis localement, envoyés à POST /events/:id/media après la création. */
export interface EventMediaInput {
  logo: SelectedMedia | null;
  images: SelectedMedia[];
}
