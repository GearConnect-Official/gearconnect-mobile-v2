import type { TicketStatus } from '@/types/support.types';
import { isTicketClosed, ticketStatusDisplay } from './ticketLabels';

test('ticketStatusDisplay traduit chaque état', () => {
  expect(ticketStatusDisplay('WAITING_USER')).toEqual({
    label: 'Réponse attendue',
    color: 'warning',
  });
  expect(ticketStatusDisplay('RESOLVED').label).toBe('Résolu');
});

test('ticketStatusDisplay ne plante pas sur un état inconnu de l’app', () => {
  expect(ticketStatusDisplay('NOUVEL_ETAT' as TicketStatus).label).toBe('Envoyé');
});

test('isTicketClosed : seulement résolu ou fermé', () => {
  expect(isTicketClosed('RESOLVED')).toBe(true);
  expect(isTicketClosed('CLOSED')).toBe(true);
  expect(isTicketClosed('OPEN')).toBe(false);
  expect(isTicketClosed('WAITING_USER')).toBe(false);
});
