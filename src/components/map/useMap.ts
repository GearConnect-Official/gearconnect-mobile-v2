import { useAuth } from '@clerk/expo';
import * as Location from 'expo-location';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { getEventsNearby } from '@/services/api/eventService';
import { getCurrentUser } from '@/services/api/postService';
import type { Event } from '@/types/event.types';

export type MapMarker = {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  location: string;
  date: string;
  participantCount: number;
  distanceKm: number;
};

function getDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function toMapMarkers(events: Event[], userLat: number, userLng: number): MapMarker[] {
  return events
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
      distanceKm: getDistanceKm(userLat, userLng, event.latitude, event.longitude),
    }));
}

export function useMap() {
  const { getToken } = useAuth();
  const [cameraPosition, setCameraPosition] = useState({
    coordinates: { latitude: 48.8566, longitude: 2.3522 },
    zoom: 10,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [markers, setMarkers] = useState<MapMarker[]>([]);
  const [selectedMarkerId, setSelectedMarkerId] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(
    null,
  );
  const [canCreateEvent, setCanCreateEvent] = useState(false);

  // Localise l'utilisateur une seule fois au montage, et centre la carte sur lui.
  useEffect(() => {
    async function locateUser() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setIsLoading(false);
          return;
        }
        const location = await Location.getCurrentPositionAsync({});
        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
        setCameraPosition({
          coordinates: {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          },
          zoom: 14,
        });
      } catch (e) {
        Alert.alert(
          'Erreur',
          e instanceof Error ? e.message : 'Impossible de charger les événements.',
        );
      } finally {
        setIsLoading(false);
      }
    }
    locateUser();
  }, []);

  // Recharge les événements à chaque retour sur la carte (ex. après en avoir créé un).

  useFocusEffect(
    // biome-ignore lint/correctness/useExhaustiveDependencies: getToken est volontairement exclu.
    useCallback(() => {
      if (!userLocation) return;
      async function loadEvents(lat: number, lng: number) {
        try {
          const token = await getToken();
          const events = await getEventsNearby(lat, lng, 1000, token);
          setMarkers(toMapMarkers(events, lat, lng));
        } catch (e) {
          Alert.alert(
            'Erreur',
            e instanceof Error ? e.message : 'Impossible de charger les événements.',
          );
        }
      }
      loadEvents(userLocation.latitude, userLocation.longitude);
    }, [userLocation]),
  );

  // Le bouton « créer » n'est montré qu'aux comptes certifiés (l'API refuse les autres de toute façon).
  // Chargé à part : un échec ici masque juste le bouton, sans toucher à la carte.
  // biome-ignore lint/correctness/useExhaustiveDependencies: chargement unique au montage, getToken est volontairement exclu.
  useEffect(() => {
    async function loadCertification() {
      try {
        const token = await getToken();
        if (!token) return;
        const me = await getCurrentUser(token);
        setCanCreateEvent(me.isVerify);
      } catch {
        setCanCreateEvent(false);
      }
    }
    loadCertification();
  }, []);

  return {
    canCreateEvent,
    cameraPosition,
    isLoading,
    markers,
    selectedMarkerId,
    setSelectedMarkerId,
    userLocation,
  };
}
