/// <reference types="jest" />
import { act, renderHook } from '@testing-library/react-native';
import { useNewTicket } from './useNewTicket';

jest.mock('@clerk/expo', () => ({ useAuth: () => ({ getToken: async () => 'tok' }) }));

const mockReplace = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ replace: mockReplace }) }));

const mockCreateTicket = jest.fn();
jest.mock('@/services/api/supportService', () => ({
  createTicket: (...args: unknown[]) => mockCreateTicket(...args),
}));

beforeEach(() => {
  mockReplace.mockReset();
  mockCreateTicket.mockReset().mockResolvedValue(12);
});

async function renderFilled() {
  const view = await renderHook(() => useNewTicket());
  await act(async () => {
    view.result.current.setSubject('technical');
    view.result.current.setTitle('  Bug ');
    view.result.current.setMessage(' Ça plante ');
  });
  return view;
}

test('envoie le ticket nettoyé puis ouvre l’échange', async () => {
  const { result } = await renderFilled();

  await act(async () => {
    await result.current.submit();
  });

  expect(mockCreateTicket).toHaveBeenCalledWith(
    { subject: 'technical', title: 'Bug', message: 'Ça plante' },
    'tok',
  );
  expect(mockReplace).toHaveBeenCalledWith('/ticket?id=12');
});

test('sujet, titre et message sont obligatoires', async () => {
  const { result } = await renderFilled();
  expect(result.current.canSubmit).toBe(true);

  await act(async () => result.current.setTitle('   '));
  expect(result.current.canSubmit).toBe(false);

  await act(async () => {
    await result.current.submit();
  });
  expect(mockCreateTicket).not.toHaveBeenCalled();
});

test('échec : erreur affichée, saisie conservée, pas de navigation', async () => {
  mockCreateTicket.mockRejectedValue(new Error("Impossible d'envoyer."));
  const { result } = await renderFilled();

  await act(async () => {
    await result.current.submit();
  });

  expect(result.current.error).toBe("Impossible d'envoyer.");
  expect(result.current.message).toBe(' Ça plante ');
  expect(result.current.sending).toBe(false);
  expect(mockReplace).not.toHaveBeenCalled();
});
