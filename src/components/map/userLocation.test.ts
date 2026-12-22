import {
  getCurrentPositionAsync,
  getLastKnownPositionAsync,
  requestForegroundPermissionsAsync,
} from 'expo-location';
import { getUserLocation } from './userLocation';

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  getLastKnownPositionAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

const mockPermission = requestForegroundPermissionsAsync as jest.Mock;
const mockLastKnown = getLastKnownPositionAsync as jest.Mock;
const mockCurrent = getCurrentPositionAsync as jest.Mock;

const at = (latitude: number, longitude: number) => ({ coords: { latitude, longitude } });

beforeEach(() => {
  jest.resetAllMocks();
  mockPermission.mockResolvedValue({ status: 'granted' });
});

test('position récente connue : renvoyée sans attendre le GPS', async () => {
  mockLastKnown.mockResolvedValue(at(48, 2));

  expect(await getUserLocation()).toEqual({ latitude: 48, longitude: 2 });
  expect(mockCurrent).not.toHaveBeenCalled();
});

test('aucune position récente : demande la position au GPS', async () => {
  mockLastKnown.mockResolvedValue(null);
  mockCurrent.mockResolvedValue(at(43.7, 7.4));

  expect(await getUserLocation()).toEqual({ latitude: 43.7, longitude: 7.4 });
});

test('GPS sans signal : reprend une position plus ancienne', async () => {
  mockLastKnown.mockResolvedValueOnce(null).mockResolvedValueOnce(at(45, 4));
  mockCurrent.mockRejectedValue(new Error('Current location is unavailable'));

  expect(await getUserLocation()).toEqual({ latitude: 45, longitude: 4 });
});

test('GPS sans signal et aucune position connue : null, sans erreur', async () => {
  mockLastKnown.mockResolvedValue(null);
  mockCurrent.mockRejectedValue(new Error('Current location is unavailable'));

  expect(await getUserLocation()).toBeNull();
});

test('localisation refusée : null, sans interroger le GPS', async () => {
  mockPermission.mockResolvedValue({ status: 'denied' });

  expect(await getUserLocation()).toBeNull();
  expect(mockLastKnown).not.toHaveBeenCalled();
  expect(mockCurrent).not.toHaveBeenCalled();
});

test('demande de permission en échec : null, sans erreur', async () => {
  mockPermission.mockRejectedValue(new Error('boom'));

  expect(await getUserLocation()).toBeNull();
});
