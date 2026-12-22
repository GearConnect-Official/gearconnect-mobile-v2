/** Message affiché pour une erreur : une coupure réseau est traduite, le reste vient de l'API. */
export function toErrorMessage(e: unknown, fallback: string): string {
  if (!(e instanceof Error)) return fallback;
  if (e instanceof TypeError || /network|failed to fetch/i.test(e.message)) {
    return 'Connexion impossible. Vérifie ta connexion internet.';
  }
  return e.message;
}

/** Lit le message d'erreur `{ error }` du back, ou renvoie le message par défaut. */
export async function apiErrorMessage(res: Response, fallback: string): Promise<string> {
  const body = await res.json().catch(() => null);
  return body?.error ?? fallback;
}
