import { Platform } from 'react-native';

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

/**
 * La carte native peut-elle s'afficher ? Sur Android, monter `GoogleMaps.View` sans clé Google Maps
 * ferme l'app (« API key not found »). Apple Maps n'a pas besoin de clé.
 */
export function canShowNativeMap(os: string, googleMapsApiKey: string | undefined): boolean {
  if (os === 'ios') return true;
  return os === 'android' && Boolean(googleMapsApiKey?.trim());
}

export const ENV = {
  apiUrl: resolveApiUrl(process.env.EXPO_PUBLIC_API_URL, __DEV__),
  // Base des liens partageables (App/Universal Links). Doit matcher app.json.
  webUrl: process.env.EXPO_PUBLIC_WEB_URL ?? 'https://gearconnect.app',
  // La clé part aussi dans le manifeste Android (app.config.js) : refaire le build après l'avoir changée.
  hasNativeMap: canShowNativeMap(Platform.OS, process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY),
};
