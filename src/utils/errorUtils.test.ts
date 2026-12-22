import { apiErrorMessage, toErrorMessage } from './errorUtils';

test('garde le message d’une erreur de l’API', () => {
  expect(toErrorMessage(new Error('Impossible de charger.'), 'Erreur')).toBe(
    'Impossible de charger.',
  );
});

test('traduit une coupure réseau', () => {
  expect(toErrorMessage(new TypeError('Network request failed'), 'Erreur')).toBe(
    'Connexion impossible. Vérifie ta connexion internet.',
  );
  expect(toErrorMessage(new Error('Failed to fetch'), 'Erreur')).toBe(
    'Connexion impossible. Vérifie ta connexion internet.',
  );
});

test('utilise le message de secours si ce n’est pas une erreur', () => {
  expect(toErrorMessage('oups', 'Erreur')).toBe('Erreur');
});

test('lit le message d’erreur renvoyé par l’API', async () => {
  const res = { json: async () => ({ error: 'Une image dépasse 10 Mo' }) } as Response;

  expect(await apiErrorMessage(res, 'Erreur')).toBe('Une image dépasse 10 Mo');
});

test('utilise le message de secours si la réponse n’est pas du JSON (page du serveur web)', async () => {
  const res = { json: () => Promise.reject(new SyntaxError('<html>')) } as unknown as Response;

  expect(await apiErrorMessage(res, 'Erreur')).toBe('Erreur');
});
