import { useAuth } from '@clerk/expo';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { getCurrentUser } from '@/services/api/postService';
import {
  getTicketThread,
  resolveTicket,
  sendTicketMessage,
  TicketClosedError,
} from '@/services/api/supportService';
import type { TicketThread } from '@/types/support.types';
import { toErrorMessage } from '@/utils/errorUtils';

/** Charge l'échange du ticket `ticketId`, envoie mes réponses et permet de le marquer comme résolu. */
export function useTicket(ticketId: number) {
  const { getToken } = useAuth();
  const [thread, setThread] = useState<TicketThread | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  const load = async () => {
    setError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error('Session expirée, reconnecte-toi.');
      const me = await getCurrentUser(token);
      setThread(await getTicketThread(ticketId, me.id, token));
    } catch (e) {
      setError(toErrorMessage(e, 'Erreur de chargement.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: recharge seulement quand le ticket change.
  useEffect(() => {
    load();
  }, [ticketId]);

  const refresh = () => {
    setRefreshing(true);
    load();
  };

  const send = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    try {
      const token = await getToken();
      if (!token) throw new Error('Session expirée, reconnecte-toi.');
      const sent = await sendTicketMessage(ticketId, text, token);
      setThread((prev) => prev && { ...prev, messages: [...prev.messages, sent] });
      setDraft('');
    } catch (e) {
      if (e instanceof TicketClosedError) {
        Alert.alert('Ticket terminé', e.message);
        // Affiche le nouvel état, qui retire le champ de réponse, et le dernier message du support.
        await load();
        return;
      }
      Alert.alert('Échec', toErrorMessage(e, "Impossible d'envoyer ta réponse."));
    } finally {
      setSending(false);
    }
  };

  const markResolved = async () => {
    try {
      const token = await getToken();
      if (!token) throw new Error('Session expirée, reconnecte-toi.');
      await resolveTicket(ticketId, token);
      setThread((prev) => prev && { ...prev, status: 'RESOLVED' });
    } catch (e) {
      Alert.alert('Échec', toErrorMessage(e, 'Impossible de mettre à jour.'));
    }
  };

  const confirmResolved = () => {
    Alert.alert('Problème résolu ?', 'Tu ne pourras plus répondre dans ce ticket.', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Oui, résolu', onPress: markResolved },
    ]);
  };

  return {
    thread,
    loading,
    refreshing,
    error,
    refresh,
    draft,
    setDraft,
    sending,
    send,
    confirmResolved,
  };
}
