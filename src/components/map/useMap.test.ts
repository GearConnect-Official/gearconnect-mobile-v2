import { act, renderHook, waitFor } from '@testing-library/react-native';
import { getCurrentPositionAsync, requestForegroundPermissionsAsync } from 'expo-location';
import { Alert } from 'react-native';
import { getEventsNearby } from '@/services/api/eventService';
import { useMap } from './useMap';

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  // Aucune position récente connue : c'est getCurrentPositionAsync qui répond (cf. userLocation.test.ts).
  getLastKnownPositionAsync: jest.fn().mockResolvedValue(null),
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

jest.mock('@clerk/expo', () => ({
  useAuth: () => ({
    getToken: jest.fn().mockResolvedValue('token123'),
  }),
}));

const PAUL_RICARD = {
  id: 2,
  name: 'Nouvel événement',
  description: '',
  location: 'Circuit Paul Ricard',
  latitude: 48.01,
  longitude: 2.01,
  date: '2026-08-01T10:00:00Z',
  organizerId: 'user1',
  participantsCount: 0,
};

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

test('permission refusée : événements autour de Paris, sans distance', async () => {
  (requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'denied' });
  (getEventsNearby as jest.Mock).mockResolvedValue([PAUL_RICARD]);

  const { result } = await renderHook(() => useMap());
  await act(async () => {});

  expect(result.current.cameraPosition.coordinates).toEqual({
    latitude: 48.8566,
    longitude: 2.3522,
  });
  expect(result.current.userLocation).toBe(null);
  expect(result.current.isLoading).toBe(false);
  expect(getEventsNearby).toHaveBeenLastCalledWith(48.8566, 2.3522, 1000, 'token123');
  expect(result.current.markers).toEqual([
    expect.objectContaining({ title: 'Nouvel événement', distanceKm: null }),
  ]);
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
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  (requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'granted' });
  (getCurrentPositionAsync as jest.Mock).mockResolvedValue({
    coords: { latitude: 48.0, longitude: 2.0 },
  });
  (getEventsNearby as jest.Mock).mockRejectedValue(new Error('401'));

  const { result } = await renderHook(() => useMap());
  await act(async () => {});

  expect(result.current.isLoading).toBe(false);
  expect(result.current.markers).toEqual([]);
  expect(alert).toHaveBeenCalledTimes(1);
  alert.mockRestore();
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
  getEventsNearbyMock.mockResolvedValue([PAUL_RICARD]);
  await act(async () => {
    refocus();
  });

  expect(getEventsNearbyMock).toHaveBeenCalledTimes(2);
  expect(result.current.markers.map((m) => m.title)).toEqual(['Nouvel événement']);
});

describe('position longue à venir', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    (requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'granted' });
    (getEventsNearby as jest.Mock).mockClear().mockResolvedValue([PAUL_RICARD]);
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  test('pas de chargement des événements tant que la carte attend la position', async () => {
    (getCurrentPositionAsync as jest.Mock).mockReturnValue(new Promise(() => {}));

    const { result } = await renderHook(() => useMap());
    await act(async () => {
      jest.advanceTimersByTime(4000);
      refocus();
    });

    expect(result.current.isLoading).toBe(true);
    expect(getEventsNearby).not.toHaveBeenCalled();
  });

  test("après 5 s la carte s'ouvre sans la position, puis se recentre à son arrivée", async () => {
    let givePosition: (position: unknown) => void = () => {};
    (getCurrentPositionAsync as jest.Mock).mockReturnValue(
      new Promise((resolve) => {
        givePosition = resolve;
      }),
    );

    const { result } = await renderHook(() => useMap());
    await act(async () => {
      jest.advanceTimersByTime(5000);
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.isLocating).toBe(true);
    expect(getEventsNearby).toHaveBeenLastCalledWith(48.8566, 2.3522, 1000, 'token123');

    await act(async () => {
      givePosition({ coords: { latitude: 48, longitude: 2 } });
    });

    expect(result.current.isLocating).toBe(false);
    expect(result.current.cameraPosition).toEqual({
      coordinates: { latitude: 48, longitude: 2 },
      zoom: 14,
    });
    expect(getEventsNearby).toHaveBeenLastCalledWith(48, 2, 1000, 'token123');
    expect(result.current.markers[0].distanceKm).toBeCloseTo(1.3, 1);
  });
});

test('locate redemande la position après un refus', async () => {
  (requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'denied' });
  (getEventsNearby as jest.Mock).mockResolvedValue([]);
  const { result } = await renderHook(() => useMap());
  await act(async () => {});

  await act(async () => {
    expect(await result.current.locate()).toBe(false);
  });
  expect(result.current.userLocation).toBe(null);

  (requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'granted' });
  (getCurrentPositionAsync as jest.Mock).mockResolvedValue({
    coords: { latitude: 48.0, longitude: 2.0 },
  });
  await act(async () => {
    expect(await result.current.locate()).toBe(true);
  });
  expect(result.current.userLocation).toEqual({ latitude: 48.0, longitude: 2.0 });
});

test('les événements terminés ne sont pas sur la carte', async () => {
  (requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status: 'granted' });
  (getCurrentPositionAsync as jest.Mock).mockResolvedValue({
    coords: { latitude: 48.0, longitude: 2.0 },
  });
  (getEventsNearby as jest.Mock).mockResolvedValue([
    { ...PAUL_RICARD, id: 1, finished: true },
    { ...PAUL_RICARD, id: 2, finished: false },
  ]);

  const { result } = await renderHook(() => useMap());
  await waitFor(() => expect(result.current.markers).toHaveLength(1));

  expect(result.current.markers[0].id).toBe('2');
});
