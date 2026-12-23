/** État d'un ticket de support, géré par les admins (l'utilisateur peut seulement le résoudre). */
export type TicketStatus =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'WAITING_USER'
  | 'NEEDS_MAINTENANCE'
  | 'RESOLVED'
  | 'CLOSED';

/** Ticket affiché dans la liste. */
export interface SupportTicket {
  id: number;
  title: string;
  status: TicketStatus;
  /** Dernier message échangé (vide si le ticket n'en a pas). */
  lastMessage: string;
  updatedAt: string;
  /** Vrai si la dernière réponse du support n'a pas encore été ouverte. */
  unread: boolean;
}

/** Message d'un ticket : le mien (`isMine`) ou celui du support. */
export interface TicketMessage {
  id: number;
  content: string;
  createdAt: string;
  isMine: boolean;
}

/** Échange complet d'un ticket, du plus ancien message au plus récent. */
export interface TicketThread {
  /** Titre donné à la demande (null s'il est inconnu). */
  title: string | null;
  status: TicketStatus;
  messages: TicketMessage[];
}

/** Données d'un nouveau ticket (POST /landing/contact). */
export interface CreateTicketInput {
  subject: string;
  title: string;
  message: string;
}
