import { act, renderHook } from '@testing-library/react-native';
import { getAllEvents } from '@/services/api/eventService';
import { useEvents } from './useEvents';

jest.mock('@/services/api/eventService', () => ({
  getAllEvents: jest.fn(),
}));

jest.mock('@clerk/expo', () => ({
  useAuth: () => ({
    getToken: jest.fn().mockResolvedValue('token123'),
  }),
}));

test('Events retournés', async () => {
  (getAllEvents as jest.Mock).mockResolvedValue([
    {
      id: '1',
      title: 'Course Monaco',
      location: { name: 'Circuit de Monaco', latitude: 43.7, longitude: 7.4 },
      date: '2026-07-15T10:00:00Z',
      organizerId: 'user1',
      participantsCount: 0,
    },
  ]);

  const { result } = await renderHook(() => useEvents());
  await act(async () => {});

  expect(result.current.events).toEqual([
    {
      id: '1',
      title: 'Course Monaco',
      location: { name: 'Circuit de Monaco', latitude: 43.7, longitude: 7.4 },
      date: '2026-07-15T10:00:00Z',
      organizerId: 'user1',
      participantsCount: 0,
    },
  ]);
  expect(result.current.isLoading).toBe(false);
  expect(getAllEvents).toHaveBeenCalledWith('token123');
});

test('List vide', async () => {
  (getAllEvents as jest.Mock).mockResolvedValue([]);

  const { result } = await renderHook(() => useEvents());
  await act(async () => {});

  expect(result.current.events).toEqual([]);
  expect(result.current.isLoading).toBe(false);
});

test('écarte les événements passés et commence par le plus proche dans le temps', async () => {
  (getAllEvents as jest.Mock).mockResolvedValue([
    { id: 1, date: '2027-05-01T10:00:00Z', finished: false },
    { id: 2, date: '2026-01-10T10:00:00Z', finished: true },
    { id: 3, date: '2027-02-01T10:00:00Z', finished: false },
  ]);

  const { result } = await renderHook(() => useEvents());
  await act(async () => {});

  expect(result.current.events.map((e) => e.id)).toEqual([3, 1]);
});
