import { ENV } from '@/config/env';
import type {
  CreateTicketInput,
  SupportTicket,
  TicketMessage,
  TicketStatus,
  TicketThread,
} from '@/types/support.types';

// Les tickets de l'app et ceux du site vitrine passent par les mêmes routes.
const BASE = `${ENV.apiUrl}/landing/contact`;

/** Ticket brut renvoyé par l'API (`messages` ne contient que le dernier). */
interface ApiTicket {
  id: number;
  name: string | null;
  status: TicketStatus;
  messages: { content: string }[];
  updatedAt: string;
  /** Absent tant que l'API n'est pas à jour. */
  unread?: boolean;
}

/** Liste mes tickets, du plus récent au plus ancien (GET /landing/contact/tickets). */
export async function getMyTickets(token: string): Promise<SupportTicket[]> {
  const res = await fetch(`${BASE}/tickets`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error('Impossible de charger tes tickets.');
  }
  const data: { tickets: ApiTicket[] } = await res.json();
  return data.tickets.map((ticket) => ({
    id: ticket.id,
    title: ticket.name ?? 'Sans titre',
    status: ticket.status,
    lastMessage: ticket.messages[0]?.content ?? '',
    updatedAt: ticket.updatedAt,
    unread: Boolean(ticket.unread),
  }));
}

/** Ouvre un ticket (POST /landing/contact) et renvoie son id. */
export async function createTicket(input: CreateTicketInput, token: string): Promise<number> {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error("Impossible d'envoyer ton message au support.");
  }
  const data: { ticketId: number } = await res.json();
  return data.ticketId;
}

/** Récupère l'échange d'un ticket et le marque comme lu (GET /landing/contact/tickets/:id/messages). */
export async function getTicketThread(
  ticketId: number,
  currentUserId: number,
  token: string,
): Promise<TicketThread> {
  const res = await fetch(`${BASE}/tickets/${ticketId}/messages`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 404) {
    throw new Error("Ce ticket n'est plus disponible.");
  }
  if (!res.ok) {
    throw new Error('Impossible de charger ce ticket.');
  }
  const data: {
    title?: string;
    status: TicketStatus;
    messages: { id: number; content: string; createdAt: string; senderId: number }[];
  } = await res.json();
  return {
    title: data.title || null,
    status: data.status,
    messages: data.messages.map((message) => ({
      id: message.id,
      content: message.content,
      createdAt: message.createdAt,
      isMine: message.senderId === currentUserId,
    })),
  };
}

/** Le support a terminé le ticket entre-temps : on ne peut plus y répondre. */
export class TicketClosedError extends Error {
  constructor() {
    super('Ce ticket est terminé. Écris un nouveau message au support si besoin.');
  }
}

/** Répond dans un ticket (POST /landing/contact/tickets/:id/messages). */
export async function sendTicketMessage(
  ticketId: number,
  content: string,
  token: string,
): Promise<TicketMessage> {
  const res = await fetch(`${BASE}/tickets/${ticketId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ message: content }),
  });
  if (res.status === 409) {
    throw new TicketClosedError();
  }
  if (!res.ok) {
    throw new Error("Impossible d'envoyer ta réponse.");
  }
  const { message }: { message: { id: number; content: string; createdAt: string } } =
    await res.json();
  return {
    id: message.id,
    content: message.content,
    createdAt: message.createdAt,
    isMine: true,
  };
}

/** Marque mon ticket comme résolu (PATCH /landing/contact/tickets/:id/status). */
export async function resolveTicket(ticketId: number, token: string): Promise<void> {
  const res = await fetch(`${BASE}/tickets/${ticketId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ status: 'RESOLVED' }),
  });
  if (!res.ok) {
    throw new Error('Impossible de marquer le ticket comme résolu.');
  }
}
