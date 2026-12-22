import { act, renderHook } from '@testing-library/react-native';
import { Alert } from 'react-native';
import {
  getEventById,
  getEventTags,
  getRelatedProducts,
  joinEvent,
} from '@/services/api/eventService';
import { useEventDetail } from './useEventDetail';

jest.mock('@/services/api/eventService', () => ({
  getEventById: jest.fn(),
  getEventTags: jest.fn(),
  getRelatedProducts: jest.fn(),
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

const mockTags = [{ id: 1, eventId: 1, tagId: 4, tag: { id: 4, name: 'Karting', createdAt: '' } }];
const mockProducts = [{ id: 1, name: 'Casque', price: 120, link: 'https://shop.fr', eventId: 1 }];

beforeEach(() => {
  jest.clearAllMocks();
  (getEventTags as jest.Mock).mockResolvedValue([]);
  (getRelatedProducts as jest.Mock).mockResolvedValue([]);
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

test("charge les tags et les produits liés avec l'événement", async () => {
  mockGetToken.mockResolvedValue('token-123');
  (getEventById as jest.Mock).mockResolvedValue(mockEvent);
  (getEventTags as jest.Mock).mockResolvedValue(mockTags);
  (getRelatedProducts as jest.Mock).mockResolvedValue(mockProducts);

  const { result } = await renderHook(() => useEventDetail('1'));
  await act(async () => {});

  expect(result.current.tags).toEqual(mockTags);
  expect(result.current.products).toEqual(mockProducts);
  expect(getEventTags).toHaveBeenCalledWith('1', 'token-123');
  expect(getRelatedProducts).toHaveBeenCalledWith('1', 'token-123');
});

test("si les tags ou les produits échouent, l'événement s'affiche quand même", async () => {
  mockGetToken.mockResolvedValue('token-123');
  (getEventById as jest.Mock).mockResolvedValue(mockEvent);
  (getEventTags as jest.Mock).mockRejectedValue(new Error('tags'));
  (getRelatedProducts as jest.Mock).mockRejectedValue(new Error('produits'));

  const { result } = await renderHook(() => useEventDetail('1'));
  await act(async () => {});

  expect(result.current.event).toEqual(mockEvent);
  expect(result.current.error).toBeNull();
  expect(result.current.tags).toEqual([]);
  expect(result.current.products).toEqual([]);
});

test('lance les trois requêtes en parallèle', async () => {
  mockGetToken.mockResolvedValue('token-123');
  // L'événement ne se résout jamais : les tags et produits doivent être demandés quand même.
  (getEventById as jest.Mock).mockReturnValue(new Promise(() => {}));

  await renderHook(() => useEventDetail('1'));
  await act(async () => {});

  expect(getEventTags).toHaveBeenCalled();
  expect(getRelatedProducts).toHaveBeenCalled();
});
