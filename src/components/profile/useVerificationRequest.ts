import { useAuth } from '@clerk/expo';
import { useEffect, useState } from 'react';
import { getCurrentUser } from '@/services/api/postService';
import {
  getMyVerificationRequest,
  sendVerificationRequest,
} from '@/services/api/verificationService';
import type { VerificationRequest } from '@/types/verification.types';
import { toErrorMessage } from '@/utils/errorUtils';

/** Ce que l'écran affiche : compte déjà certifié, demande en attente, ou formulaire. */
type VerificationStep = 'certified' | 'pending' | 'form';

/** Charge l'état de certification du compte connecté et envoie sa demande aux admins. */
export function useVerificationRequest() {
  const { getToken } = useAuth();
  const [isCertified, setIsCertified] = useState(false);
  const [request, setRequest] = useState<VerificationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error('Session expirée, reconnecte-toi.');
      const [me, current] = await Promise.all([
        getCurrentUser(token),
        getMyVerificationRequest(token),
      ]);
      setIsCertified(me.isVerify);
      setRequest(current);
    } catch (e) {
      setLoadError(toErrorMessage(e, 'Erreur de chargement.'));
    } finally {
      setLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: chargement unique au montage.
  useEffect(() => {
    load();
  }, []);

  const send = async () => {
    const text = message.trim();
    if (!text || sending) return;
    setSending(true);
    setSendError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error('Session expirée, reconnecte-toi.');
      setRequest(await sendVerificationRequest(text, token));
      setMessage('');
    } catch (e) {
      setSendError(toErrorMessage(e, "Impossible d'envoyer la demande."));
    } finally {
      setSending(false);
    }
  };

  let step: VerificationStep = 'form';
  if (isCertified) step = 'certified';
  else if (request?.status === 'PENDING') step = 'pending';

  return {
    step,
    request,
    /** Vrai si la dernière demande a été refusée : une nouvelle peut être envoyée. */
    wasRejected: request?.status === 'REJECTED',
    loading,
    loadError,
    reload: load,
    message,
    setMessage,
    sending,
    sendError,
    send,
  };
}
