import * as Location from 'expo-location';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

/** Une position connue depuis moins longtemps que ça est reprise telle quelle, sans attendre le GPS. */
const RECENT_POSITION_MS = 5 * 60 * 1000;

/**
 * Position de l'utilisateur, ou null si elle est refusée ou introuvable (GPS coupé, pas de signal).
 * Ne lève jamais d'erreur, mais peut prendre plus de 30 s : ne pas bloquer un écran en l'attendant.
 */
export async function getUserLocation(): Promise<Coordinates | null> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;
    const position =
      (await Location.getLastKnownPositionAsync({ maxAge: RECENT_POSITION_MS })) ??
      // Pas de signal : une position plus ancienne vaut mieux que rien.
      (await Location.getCurrentPositionAsync({}).catch(() =>
        Location.getLastKnownPositionAsync(),
      ));
    if (!position) return null;
    return { latitude: position.coords.latitude, longitude: position.coords.longitude };
  } catch {
    return null;
  }
}
