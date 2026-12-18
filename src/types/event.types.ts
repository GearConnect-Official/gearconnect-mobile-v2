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
};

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
