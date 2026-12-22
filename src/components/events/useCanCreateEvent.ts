import { useAuth } from '@clerk/expo';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { AppState } from 'react-native';
import { getCurrentUser } from '@/services/api/postService';

/** Indique si l'utilisateur connecté est certifié, donc autorisé à créer un événement. */
export function useCanCreateEvent(): boolean {
  const { getToken } = useAuth();
  const [canCreate, setCanCreate] = useState(false);

  // Relu à chaque retour sur l'écran ou dans l'app : la certification a pu être acceptée ou retirée entre-temps.
  useFocusEffect(
    // biome-ignore lint/correctness/useExhaustiveDependencies: `getToken` change de référence à chaque render.
    useCallback(() => {
      let cancelled = false;
      async function load() {
        try {
          const token = await getToken();
          if (!token) return;
          const me = await getCurrentUser(token);
          if (!cancelled) setCanCreate(me.isVerify);
        } catch {
          // On garde le dernier état connu : le back refuse de toute façon les comptes non certifiés (403).
        }
      }
      load();
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') load();
      });
      return () => {
        cancelled = true;
        subscription.remove();
      };
    }, []),
  );

  return canCreate;
}
