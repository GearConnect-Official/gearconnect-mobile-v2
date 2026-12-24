import { useAuth } from '@clerk/expo';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import { getEventsNearby } from '@/services/api/eventService';
import type { Event } from '@/types/event.types';
import { toErrorMessage } from '@/utils/errorUtils';
import { keepUpcoming } from '@/utils/eventUtils';
import { type Coordinates, getUserLocation } from './userLocation';

export type MapMarker = {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  location: string;
  date: string;
  participantCount: number;
  /** Distance jusqu'à l'utilisateur, null tant que sa position est inconnue. */
  distanceKm: number | null;
};

/** Position de départ (Paris) quand celle de l'utilisateur est inconnue : la carte montre toute la France. */
const DEFAULT_LOCATION: Coordinates = { latitude: 48.8566, longitude: 2.3522 };
const DEFAULT_ZOOM = 5;

/** Zoom de la carte quand elle est centrée sur l'utilisateur. */
export const USER_ZOOM = 14;

/** Rayon dans lequel on cherche les événements, en km. */
const SEARCH_RADIUS_KM = 1000;

/** Attente maximale de la position : au-delà, la carte s'ouvre sans elle et se recentre à son arrivée. */
const MAX_WAIT_MS = 5000;

function getDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Pins de la carte : seuls les événements en cours ou à venir, avec leur distance à l'utilisateur. */
function toMapMarkers(events: Event[], userLocation: Coordinates | null): MapMarker[] {
  return keepUpcoming(events)
    .filter(
      (e): e is Event & { latitude: number; longitude: number } =>
        e.latitude !== null && e.longitude !== null,
    )
    .map((event) => ({
      id: String(event.id),
      latitude: event.latitude,
      longitude: event.longitude,
      title: event.name,
      location: event.location,
      date: event.date,
      participantCount: event.participantsCount,
      distanceKm:
        userLocation &&
        getDistanceKm(
          userLocation.latitude,
          userLocation.longitude,
          event.latitude,
          event.longitude,
        ),
    }));
}

/** Carte des événements : position de l'utilisateur, événements autour de lui (ou de Paris) et sélection. */
export function useMap() {
  const { getToken } = useAuth();
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLocating, setIsLocating] = useState(false);
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);

  /** Cherche la position de l'utilisateur. Renvoie faux si elle est refusée ou introuvable. */
  async function locate(): Promise<boolean> {
    setIsLocating(true);
    const location = await getUserLocation();
    if (location) setUserLocation(location);
    setIsLocating(false);
    return location !== null;
  }

  // Une seule fois au montage. La carte s'ouvre dès que la position est connue, refusée, ou trop longue à venir.
  // biome-ignore lint/correctness/useExhaustiveDependencies: localisation unique au montage, locate est volontairement exclu.
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), MAX_WAIT_MS);
    locate().then(() => {
      clearTimeout(timer);
      setIsLoading(false);
    });
    return () => clearTimeout(timer);
  }, []);

  const cameraPosition = useMemo(
    () => ({
      coordinates: userLocation ?? DEFAULT_LOCATION,
      zoom: userLocation ? USER_ZOOM : DEFAULT_ZOOM,
    }),
    [userLocation],
  );

  // Recharge les événements à chaque retour sur la carte (ex. après en avoir créé un).
  useFocusEffect(
    // biome-ignore lint/correctness/useExhaustiveDependencies: getToken est volontairement exclu.
    useCallback(() => {
      if (isLoading) return;
      async function loadEvents({ latitude, longitude }: Coordinates) {
        try {
          const token = await getToken();
          setEvents(await getEventsNearby(latitude, longitude, SEARCH_RADIUS_KM, token));
        } catch (e) {
          Alert.alert('Erreur', toErrorMessage(e, 'Impossible de charger les événements.'));
        }
      }
      loadEvents(userLocation ?? DEFAULT_LOCATION);
    }, [isLoading, userLocation]),
  );

  const markers = useMemo(() => toMapMarkers(events, userLocation), [events, userLocation]);

  return {
    cameraPosition,
    isLoading,
    isLocating,
    locate,
    markers,
    selectedMarkerId,
    setSelectedMarkerId,
    userLocation,
  };
}
