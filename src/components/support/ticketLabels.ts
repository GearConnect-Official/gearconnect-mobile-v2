import type { colors } from '@/styles/colors';
import type { TicketStatus } from '@/types/support.types';

/** Sujets proposés. Les valeurs doivent exister dans le dashboard admin, qui trie les tickets par sujet. */
export const TICKET_SUBJECTS = [
  { value: 'technical', label: 'Problème technique' },
  { value: 'account', label: 'Compte et profil' },
  { value: 'events', label: 'Événements' },
  { value: 'feed', label: 'Publications' },
  { value: 'verification', label: 'Certification' },
  { value: 'partnership', label: 'Partenariat' },
  { value: 'feedback', label: 'Suggestion' },
  { value: 'other', label: 'Autre' },
] as const;

export type TicketSubject = (typeof TICKET_SUBJECTS)[number]['value'];

interface StatusDisplay {
  label: string;
  color: keyof typeof colors;
}

const STATUS_DISPLAY: Record<TicketStatus, StatusDisplay> = {
  OPEN: { label: 'Envoyé', color: 'textSecondary' },
  IN_PROGRESS: { label: 'En cours', color: 'textPrimary' },
  WAITING_USER: { label: 'Réponse attendue', color: 'warning' },
  NEEDS_MAINTENANCE: { label: 'Correction prévue', color: 'textPrimary' },
  RESOLVED: { label: 'Résolu', color: 'success' },
  CLOSED: { label: 'Fermé', color: 'textMuted' },
};

/** Libellé et couleur d'un état de ticket (état inconnu : traité comme « Envoyé »). */
export function ticketStatusDisplay(status: TicketStatus): StatusDisplay {
  return STATUS_DISPLAY[status] ?? STATUS_DISPLAY.OPEN;
}

/** Vrai si l'échange est terminé : on ne peut plus répondre dans le ticket. */
export function isTicketClosed(status: TicketStatus): boolean {
  return status === 'RESOLVED' || status === 'CLOSED';
}
