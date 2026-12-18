import { act, renderHook, waitFor } from '@testing-library/react-native';
import { getCurrentPositionAsync, requestForegroundPermissionsAsync } from 'expo-location';
import { getEventsNearby } from '@/services/api/eventService';
import { useMap } from './useMap';

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

// `useFocusEffect` se comporte comme un `useEffect` ; le dernier callback est gardé
// pour simuler un retour sur l'écran avec `refocus()`.
let lastFocusCallback: (() => void) | null = null;
jest.mock('expo-router', () => {
  const { useEffect } = require('react');
  return {
    useFocusEffect: (callback: () => void) => {
      lastFocusCallback = callback;
      useEffect(callback, [callback]);
    },
  };
});
const refocus = () => lastFocusCallback?.();

jest.mock('@/services/api/eventService', () => ({
  getEventsNearby: jest.fn(),
}));

const mockGetCurrentUser = jest.fn();
jest.mock('@/services/api/postService', () => ({
  getCurrentUser: (...args: unknown[]) => mockGetCurrentUser(...args),
}));

beforeEach(() => {
  mockGetCurrentUser.mockReset().mockResolvedValue({
    id: 1,
    username: 'me',
    profilePicture: null,
    isVerify: false,
  });
});

jest.mock('@clerk/expo', () => ({
  useAuth: () => ({
    getToken: jest.fn().mockResolvedValue('token123'),
  }),
}));

test('permission accordée', async () => {
  (requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'granted' });
  (getCurrentPositionAsync as jest.Mock).mockResolvedValue({
    coords: { latitude: 48.0, longitude: 2.0 },
  });
  (getEventsNearby as jest.Mock).mockResolvedValue([
    {
      id: 1,
      name: 'Course Monaco',
      description: '',
      location: { name: 'Circuit de Monaco', latitude: 43.7, longitude: 7.4 },
      latitude: 43.7,
      longitude: 7.4,
      date: '2026-07-15T10:00:00Z',
      organizerId: 'user1',
      participantsCount: 0,
    },
  ]);

  const { result } = await renderHook(() => useMap());
  await act(async () => {});

  expect(result.current.cameraPosition.coordinates).toEqual({ latitude: 48.0, longitude: 2.0 });
  expect(result.current.userLocation).toEqual({ latitude: 48.0, longitude: 2.0 });
  expect(result.current.isLoading).toBe(false);
  expect(result.current.markers).toEqual([
    {
      id: '1',
      latitude: 43.7,
      longitude: 7.4,
      title: 'Course Monaco',
      location: expect.anything(),
      date: '2026-07-15T10:00:00Z',
      participantCount: 0,
      distanceKm: expect.any(Number),
    },
  ]);
  expect(getEventsNearby).toHaveBeenCalledWith(48.0, 2.0, 1000, 'token123');
});

test('permission refusé', async () => {
  (requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'denied' });

  const { result } = await renderHook(() => useMap());
  await act(async () => {});

  expect(result.current.cameraPosition.coordinates).toEqual({
    latitude: 48.8566,
    longitude: 2.3522,
  });
  expect(result.current.userLocation).toBe(null);
  expect(result.current.isLoading).toBe(false);
  expect(result.current.markers).toEqual([]);
});

test('permission accordée — aucun event nearby', async () => {
  (requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'granted' });
  (getCurrentPositionAsync as jest.Mock).mockResolvedValue({
    coords: { latitude: 48.0, longitude: 2.0 },
  });
  (getEventsNearby as jest.Mock).mockResolvedValue([]);

  const { result } = await renderHook(() => useMap());
  await act(async () => {});

  expect(result.current.markers).toEqual([]);
  expect(result.current.isLoading).toBe(false);
});

test('selectedmarkerId est null patdéfaut', async () => {
  (requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'denied' });

  const { result } = await renderHook(() => useMap());
  await act(async () => {});

  expect(result.current.selectedMarkerId).toBe(null);
});

test('setSlectedMarkerId met à jour selectedMarkerId', async () => {
  (requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'denied' });

  const { result } = await renderHook(() => useMap());
  await act(async () => {});

  await act(() => {
    result.current.setSelectedMarkerId('42');
  });
  expect(result.current.selectedMarkerId).toBe('42');

  await act(() => {
    result.current.setSelectedMarkerId(null);
  });
  expect(result.current.selectedMarkerId).toBe(null);
});

test("l'API refuse la requête : le chargement s'arrête quand même", async () => {
  (requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'granted' });
  (getCurrentPositionAsync as jest.Mock).mockResolvedValue({
    coords: { latitude: 48.0, longitude: 2.0 },
  });
  (getEventsNearby as jest.Mock).mockRejectedValue(new Error('401'));

  const { result } = await renderHook(() => useMap());
  await act(async () => {});

  expect(result.current.isLoading).toBe(false);
  expect(result.current.markers).toEqual([]);
});

test('canCreateEvent : vrai pour un compte certifié', async () => {
  (requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'denied' });
  mockGetCurrentUser.mockResolvedValue({
    id: 1,
    username: 'orga',
    profilePicture: null,
    isVerify: true,
  });

  const { result } = await renderHook(() => useMap());
  await waitFor(() => expect(result.current.canCreateEvent).toBe(true));
});

test('canCreateEvent : faux si le compte n’est pas certifié ou si /auth/me échoue', async () => {
  (requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'denied' });

  const { result } = await renderHook(() => useMap());
  await waitFor(() => expect(mockGetCurrentUser).toHaveBeenCalled());
  expect(result.current.canCreateEvent).toBe(false);

  mockGetCurrentUser.mockRejectedValue(new Error('réseau'));
  const failed = await renderHook(() => useMap());
  await waitFor(() => expect(mockGetCurrentUser).toHaveBeenCalledTimes(2));
  expect(failed.result.current.canCreateEvent).toBe(false);
});

test('recharge les événements au retour sur la carte (ex. après une création)', async () => {
  (requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'granted' });
  (getCurrentPositionAsync as jest.Mock).mockResolvedValue({
    coords: { latitude: 48.0, longitude: 2.0 },
  });
  const getEventsNearbyMock = getEventsNearby as jest.Mock;
  getEventsNearbyMock.mockClear().mockResolvedValue([]);

  const { result } = await renderHook(() => useMap());
  await waitFor(() => expect(getEventsNearbyMock).toHaveBeenCalledTimes(1));
  expect(result.current.markers).toEqual([]);

  // L'événement vient d'être créé : l'API le renvoie au chargement suivant.
  getEventsNearbyMock.mockResolvedValue([
    {
      id: 2,
      name: 'Nouvel événement',
      description: '',
      location: 'Circuit Paul Ricard',
      latitude: 48.01,
      longitude: 2.01,
      date: '2026-08-01T10:00:00Z',
      organizerId: 'user1',
      participantsCount: 0,
    },
  ]);
  await act(async () => {
    refocus();
  });

  expect(getEventsNearbyMock).toHaveBeenCalledTimes(2);
  expect(result.current.markers.map((m) => m.title)).toEqual(['Nouvel événement']);
});

test('pas de chargement des événements tant que la position est inconnue', async () => {
  (requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'denied' });
  const getEventsNearbyMock = getEventsNearby as jest.Mock;
  getEventsNearbyMock.mockClear();

  await renderHook(() => useMap());
  await act(async () => {
    refocus();
  });

  expect(getEventsNearbyMock).not.toHaveBeenCalled();
});
