/** Lecture centralisée des variables d'environnement publiques (EXPO_PUBLIC_*). */

/** Back de prod, servi en HTTPS par nginx (le port 9000 en HTTP est voué à être fermé). */
export const PROD_API_URL = 'https://api.gearconnect.fr/api';

/**
 * URL de l'API :
 * - en dev (`__DEV__`) : EXPO_PUBLIC_API_URL du .env (ex. back local `http://<ip>:3001/api`),
 *   sinon le back de prod ;
 * - en build release : toujours du HTTPS. EXPO_PUBLIC_API_URL n'est utilisée que si elle est
 *   en https (ex. préprod), pour qu'une URL http d'un .env de dev ne parte jamais en prod.
 */
export function resolveApiUrl(fromEnv: string | undefined, isDev: boolean): string {
  const url = fromEnv?.trim().replace(/\/+$/, '');
  if (isDev) return url || PROD_API_URL;
  return url?.startsWith('https://') ? url : PROD_API_URL;
}

export const ENV = {
  apiUrl: resolveApiUrl(process.env.EXPO_PUBLIC_API_URL, __DEV__),
  // Base des liens partageables (App/Universal Links). Doit matcher app.json.
  webUrl: process.env.EXPO_PUBLIC_WEB_URL ?? 'https://gearconnect.app',
};
