import { useAuth } from '@clerk/expo';
import { useEffect, useState } from 'react';
import { getCurrentUser } from '@/services/api/postService';

/** Indique si l'utilisateur connecté est certifié, donc autorisé à créer un événement. */
export function useCanCreateEvent(): boolean {
  const { getToken } = useAuth();
  const [canCreate, setCanCreate] = useState(false);

  // Chargé une seule fois au montage : `getToken` change de référence à chaque render.
  // biome-ignore lint/correctness/useExhaustiveDependencies: chargement unique au montage, getToken est volontairement exclu.
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const token = await getToken();
        if (!token) return;
        const me = await getCurrentUser(token);
        if (!cancelled) setCanCreate(me.isVerify);
      } catch {
        // En cas d'erreur on cache le bouton : le back refuse de toute façon les comptes non certifiés (403).
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return canCreate;
}
