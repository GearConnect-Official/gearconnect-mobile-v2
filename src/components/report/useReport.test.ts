/// <reference types="jest" />
import { act, renderHook } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { useReport } from './useReport';

jest.mock('@clerk/expo', () => ({ useAuth: () => ({ getToken: async () => 'tok' }) }));

const mockBack = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ back: mockBack }) }));

const mockCreateReport = jest.fn();
jest.mock('@/services/api/reportService', () => ({
  createReport: (...args: unknown[]) => mockCreateReport(...args),
}));

const alertSpy = jest.spyOn(Alert, 'alert');

beforeEach(() => {
  alertSpy.mockReset();
  mockBack.mockReset();
  mockCreateReport.mockReset().mockResolvedValue(undefined);
});

test('envoie le motif et les précisions, remercie puis revient en arrière', async () => {
  const { result } = await renderHook(() => useReport({ userId: 42, postId: 9 }));
  await act(async () => {
    result.current.setReason('SPAM');
    result.current.setDescription('  Pub répétée ');
  });

  await act(async () => {
    await result.current.submit();
  });

  expect(mockCreateReport).toHaveBeenCalledWith(
    { userId: 42, postId: 9, reason: 'SPAM', description: 'Pub répétée' },
    'tok',
  );
  expect(alertSpy).toHaveBeenCalledWith('Merci', 'Ton signalement a été envoyé à la modération.');
  expect(mockBack).toHaveBeenCalled();
});

test('précisions vides : non envoyées', async () => {
  const { result } = await renderHook(() => useReport({ userId: 42 }));
  await act(async () => {
    result.current.setReason('FAKE_ACCOUNT');
    result.current.setDescription('   ');
  });

  await act(async () => {
    await result.current.submit();
  });

  expect(mockCreateReport).toHaveBeenCalledWith(
    { userId: 42, reason: 'FAKE_ACCOUNT', description: undefined },
    'tok',
  );
});

test('sans motif : ne fait rien', async () => {
  const { result } = await renderHook(() => useReport({ userId: 42 }));

  await act(async () => {
    await result.current.submit();
  });

  expect(mockCreateReport).not.toHaveBeenCalled();
  expect(mockBack).not.toHaveBeenCalled();
});

test('échec : erreur affichée et on reste sur l’écran', async () => {
  mockCreateReport.mockRejectedValue(new Error("Impossible d'envoyer le signalement."));
  const { result } = await renderHook(() => useReport({ userId: 42 }));
  await act(async () => result.current.setReason('SCAM'));

  await act(async () => {
    await result.current.submit();
  });

  expect(result.current.error).toBe("Impossible d'envoyer le signalement.");
  expect(result.current.sending).toBe(false);
  expect(mockBack).not.toHaveBeenCalled();
});
