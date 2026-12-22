import { renderHook, waitFor } from '@testing-library/react-native';
import { getCurrentUser } from '@/services/api/postService';
import { useCanCreateEvent } from './useCanCreateEvent';

jest.mock('@/services/api/postService', () => ({
  getCurrentUser: jest.fn(),
}));

const mockGetToken = jest.fn();
jest.mock('@clerk/expo', () => ({
  useAuth: () => ({ getToken: mockGetToken }),
}));

const user = { id: 1, username: 'pilote', profilePicture: null };

beforeEach(() => {
  jest.resetAllMocks();
  mockGetToken.mockResolvedValue('token-abc');
});

test('compte certifié : peut créer un événement', async () => {
  (getCurrentUser as jest.Mock).mockResolvedValue({ ...user, isVerify: true });

  const { result } = await renderHook(() => useCanCreateEvent());

  await waitFor(() => expect(result.current).toBe(true));
  expect(getCurrentUser).toHaveBeenCalledWith('token-abc');
});

test('compte non certifié : ne peut pas', async () => {
  (getCurrentUser as jest.Mock).mockResolvedValue({ ...user, isVerify: false });

  const { result } = await renderHook(() => useCanCreateEvent());

  await waitFor(() => expect(getCurrentUser).toHaveBeenCalled());
  expect(result.current).toBe(false);
});

test('erreur réseau : ne peut pas (bouton masqué)', async () => {
  (getCurrentUser as jest.Mock).mockRejectedValue(new Error('network'));

  const { result } = await renderHook(() => useCanCreateEvent());

  await waitFor(() => expect(getCurrentUser).toHaveBeenCalled());
  expect(result.current).toBe(false);
});

test("pas de token : ne peut pas, sans appeler l'API", async () => {
  mockGetToken.mockResolvedValue(null);

  const { result } = await renderHook(() => useCanCreateEvent());

  await waitFor(() => expect(mockGetToken).toHaveBeenCalled());
  expect(getCurrentUser).not.toHaveBeenCalled();
  expect(result.current).toBe(false);
});
