import { useAuth } from '@clerk/expo';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { createReport } from '@/services/api/reportService';
import type { ReportReason, ReportTarget } from '@/types/report.types';
import { toErrorMessage } from '@/utils/errorUtils';

/** Formulaire de signalement de `target` : motif, précisions, envoi à la modération. */
export function useReport(target: ReportTarget) {
  const { getToken } = useAuth();
  const router = useRouter();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [description, setDescription] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (reason === null || sending) return;
    setSending(true);
    setError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error('Session expirée, reconnecte-toi.');
      await createReport(
        { ...target, reason, description: description.trim() || undefined },
        token,
      );
      Alert.alert('Merci', 'Ton signalement a été envoyé à la modération.');
      router.back();
    } catch (e) {
      setError(toErrorMessage(e, "Impossible d'envoyer le signalement."));
    } finally {
      setSending(false);
    }
  };

  return { reason, setReason, description, setDescription, sending, error, submit };
}
