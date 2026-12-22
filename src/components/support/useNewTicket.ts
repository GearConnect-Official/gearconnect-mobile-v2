import { useAuth } from '@clerk/expo';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { createTicket } from '@/services/api/supportService';
import { toErrorMessage } from '@/utils/errorUtils';
import type { TicketSubject } from './ticketLabels';

/** Formulaire d'un nouveau ticket : saisie, envoi, puis ouverture du ticket créé. */
export function useNewTicket() {
  const { getToken } = useAuth();
  const router = useRouter();
  const [subject, setSubject] = useState<TicketSubject | null>(null);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = subject !== null && title.trim().length > 0 && message.trim().length > 0;

  const submit = async () => {
    if (subject === null || !canSubmit || sending) return;
    setSending(true);
    setError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error('Session expirée, reconnecte-toi.');
      const id = await createTicket(
        { subject, title: title.trim(), message: message.trim() },
        token,
      );
      // replace : le retour ramène à la liste, pas au formulaire déjà envoyé.
      router.replace(`/ticket?id=${id}`);
    } catch (e) {
      setError(toErrorMessage(e, "Impossible d'envoyer le message."));
    } finally {
      setSending(false);
    }
  };

  return {
    subject,
    setSubject,
    title,
    setTitle,
    message,
    setMessage,
    sending,
    error,
    canSubmit,
    submit,
  };
}
