import { toErrorMessage } from './errorUtils';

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
