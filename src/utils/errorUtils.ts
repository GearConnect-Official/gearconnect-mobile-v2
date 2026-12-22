/** Message affiché pour une erreur : une coupure réseau est traduite, le reste vient de l'API. */
export function toErrorMessage(e: unknown, fallback: string): string {
  if (!(e instanceof Error)) return fallback;
  if (e instanceof TypeError || /network|failed to fetch/i.test(e.message)) {
    return 'Connexion impossible. Vérifie ta connexion internet.';
  }
  return e.message;
}
