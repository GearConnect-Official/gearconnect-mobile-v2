import { act, renderHook } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { getEventById, joinEvent } from '@/services/api/eventService';
import { useEventDetail } from './useEventDetail';

jest.mock('@/services/api/eventService', () => ({
  getEventById: jest.fn(),
  joinEvent: jest.fn(),
}));

const mockGetToken = jest.fn();
jest.mock('@clerk/expo', () => ({
  useAuth: () => ({ getToken: mockGetToken }),
}));

const mockEvent = {
  id: '1',
  title: 'Course Monaco',
  location: { name: 'Circuit de Monaco', latitude: 43.7, longitude: 7.4 },
  date: '2026-07-15T10:00:00Z',
  organizerId: 'user1',
  participantsCount: 0,
  isParticipant: false,
};

beforeEach(() => {
  jest.clearAllMocks();
});

test('fetch réussi', async () => {
  mockGetToken.mockResolvedValue('token-123');
  (getEventById as jest.Mock).mockResolvedValue(mockEvent);

  const { result } = await renderHook(() => useEventDetail('1'));
  await act(async () => {});

  expect(result.current.event).toEqual(mockEvent);
  expect(result.current.isLoading).toBe(false);
  expect(getEventById).toHaveBeenCalledWith('1', 'token-123');
});

test('join appelle joinEvent et met à jour isParticipant et participantsCount', async () => {
  (getEventById as jest.Mock).mockResolvedValue(mockEvent);
  (joinEvent as jest.Mock).mockResolvedValue(undefined);
  mockGetToken.mockResolvedValue('token-123');

  const { result } = await renderHook(() => useEventDetail('1'));
  await act(async () => {});

  await act(async () => {
    await result.current.join();
  });

  expect(joinEvent).toHaveBeenCalledWith('1', 'token-123');
  expect(result.current.isJoining).toBe(false);
  expect(result.current.event?.isParticipant).toBe(true);
  expect(result.current.event?.participantsCount).toBe(1);
});

test('join sans token ne appelle pas joinEvent', async () => {
  (getEventById as jest.Mock).mockResolvedValue(mockEvent);
  mockGetToken.mockResolvedValue(null);

  const { result } = await renderHook(() => useEventDetail('1'));
  await act(async () => {});

  await act(async () => {
    await result.current.join();
  });

  expect(joinEvent).not.toHaveBeenCalled();
});

test("isAlreadyJoined est true si l'API indique isParticipant", async () => {
  (getEventById as jest.Mock).mockResolvedValue({
    ...mockEvent,
    participantsCount: 3,
    isParticipant: true,
  });
  mockGetToken.mockResolvedValue('token-123');

  const { result } = await renderHook(() => useEventDetail('1'));
  await act(async () => {});

  expect(result.current.isAlreadyJoined).toBe(true);
});

test('fetch en erreur (404) expose le message et arrête le chargement', async () => {
  (getEventById as jest.Mock).mockRejectedValue(new Error("Cet événement n'est plus disponible."));
  mockGetToken.mockResolvedValue('token-123');

  const { result } = await renderHook(() => useEventDetail('1'));
  await act(async () => {});

  expect(result.current.event).toBeNull();
  expect(result.current.error).toBe("Cet événement n'est plus disponible.");
  expect(result.current.isLoading).toBe(false);
});

test('join en erreur affiche une alerte et réactive le bouton', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  (getEventById as jest.Mock).mockResolvedValue(mockEvent);
  (joinEvent as jest.Mock).mockRejectedValue(new Error("Impossible de rejoindre l'événement."));
  mockGetToken.mockResolvedValue('token-123');

  const { result } = await renderHook(() => useEventDetail('1'));
  await act(async () => {});
  await act(async () => {
    await result.current.join();
  });

  expect(alertSpy).toHaveBeenCalledWith('Échec', "Impossible de rejoindre l'événement.");
  expect(result.current.isJoining).toBe(false);
  expect(result.current.event?.isParticipant).toBe(false);
  alertSpy.mockRestore();
});
