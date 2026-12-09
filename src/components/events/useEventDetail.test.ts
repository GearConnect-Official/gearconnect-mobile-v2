import { act, renderHook } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { getEventById, joinEvent } from '@/services/api/eventService';
import { getCurrentUser } from '@/services/api/postService';
import { useEventDetail } from './useEventDetail';

jest.mock('@/services/api/eventService', () => ({
  getEventById: jest.fn(),
  joinEvent: jest.fn(),
}));

// Comme Clerk, `getToken` est une nouvelle fonction à chaque render.
const mockGetToken = jest.fn();
jest.mock('@clerk/expo', () => ({
  useAuth: () => ({ getToken: (...args: unknown[]) => mockGetToken(...args) }),
}));

jest.mock('@/services/api/postService', () => ({
  getCurrentUser: jest.fn(),
}));

const mockEvent = {
  id: '1',
  title: 'Course Monaco',
  location: { name: 'Circuit de Monaco', latitude: 43.7, longitude: 7.4 },
  date: '2026-07-15T10:00:00Z',
  organizerId: 'user1',
  participantIds: [],
};

let alertSpy: jest.SpyInstance;

beforeEach(() => {
  jest.clearAllMocks();
  alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  mockGetToken.mockResolvedValue('token-123');
  (getEventById as jest.Mock).mockResolvedValue(mockEvent);
  (getCurrentUser as jest.Mock).mockResolvedValue({
    id: 42,
    username: 'pilote1',
    profilePicture: null,
  });
});

afterEach(() => {
  alertSpy.mockRestore();
});

test('fetch réussi', async () => {
  const { result } = await renderHook(() => useEventDetail('1'));
  await act(async () => {});

  expect(result.current.event).toEqual(mockEvent);
  expect(result.current.isLoading).toBe(false);
  expect(result.current.error).toBeNull();
  expect(getEventById).toHaveBeenCalledWith('1', 'token-123');
});

test('ne recharge pas en boucle quand getToken change de référence', async () => {
  await renderHook(() => useEventDetail('1'));
  await act(async () => {});
  await act(async () => {});

  expect(getEventById).toHaveBeenCalledTimes(1);
});

test('sans token : erreur de session, aucun appel API', async () => {
  mockGetToken.mockResolvedValue(null);

  const { result } = await renderHook(() => useEventDetail('1'));
  await act(async () => {});

  expect(result.current.isLoading).toBe(false);
  expect(result.current.event).toBeNull();
  expect(result.current.error).toBe('Session expirée, reconnecte-toi.');
  expect(getCurrentUser).not.toHaveBeenCalled();
  expect(getEventById).not.toHaveBeenCalled();
});

test('échec de getToken : erreur affichée, chargement terminé', async () => {
  mockGetToken.mockRejectedValue(new Error('Clerk indisponible'));

  const { result } = await renderHook(() => useEventDetail('1'));
  await act(async () => {});

  expect(result.current.isLoading).toBe(false);
  expect(result.current.error).toBe('Clerk indisponible');
});

test("échec de l'API : erreur affichée, chargement terminé", async () => {
  (getEventById as jest.Mock).mockRejectedValue(new Error("Impossible de récupérer l'événement."));

  const { result } = await renderHook(() => useEventDetail('1'));
  await act(async () => {});

  expect(result.current.isLoading).toBe(false);
  expect(result.current.event).toBeNull();
  expect(result.current.error).toBe("Impossible de récupérer l'événement.");
});

test('join appelle joinEvent et met à jour participantIds', async () => {
  (joinEvent as jest.Mock).mockResolvedValue(undefined);

  const { result } = await renderHook(() => useEventDetail('1'));
  await act(async () => {});

  await act(async () => {
    await result.current.join();
  });

  expect(joinEvent).toHaveBeenCalledWith('1', 'token-123');
  expect(result.current.isJoining).toBe(false);
  expect(result.current.event?.participantIds).toContain(42);
});

test("join sans token : n'appelle pas joinEvent et prévient l'utilisateur", async () => {
  const { result } = await renderHook(() => useEventDetail('1'));
  await act(async () => {});
  mockGetToken.mockResolvedValue(null);

  await act(async () => {
    await result.current.join();
  });

  expect(joinEvent).not.toHaveBeenCalled();
  expect(result.current.isJoining).toBe(false);
  expect(alertSpy).toHaveBeenCalledWith('Erreur', 'Session expirée, reconnecte-toi.');
});

test('join en échec : alerte, participantIds inchangés, bouton réactivé', async () => {
  (joinEvent as jest.Mock).mockRejectedValue(new Error("Impossible de rejoindre l'événement."));

  const { result } = await renderHook(() => useEventDetail('1'));
  await act(async () => {});

  await act(async () => {
    await result.current.join();
  });

  expect(result.current.isJoining).toBe(false);
  expect(result.current.event?.participantIds).toEqual([]);
  expect(alertSpy).toHaveBeenCalledWith('Erreur', "Impossible de rejoindre l'événement.");
});

test('isAlreadyJoined est true si userId déjà dans participantIds', async () => {
  (getEventById as jest.Mock).mockResolvedValue({ ...mockEvent, participantIds: [42] });

  const { result } = await renderHook(() => useEventDetail('1'));
  await act(async () => {});

  expect(result.current.isAlreadyJoined).toBe(true);
});
