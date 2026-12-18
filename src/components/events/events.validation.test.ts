import { isValidPrice, isValidUrl } from './events.validation';

test('isValidUrl accepte http et https', () => {
  expect(isValidUrl('https://gearconnect.fr')).toBe(true);
  expect(isValidUrl('http://exemple.com/billets?id=1')).toBe(true);
});

test('isValidUrl refuse les valeurs sans protocole, avec espaces ou vides', () => {
  expect(isValidUrl('gearconnect.fr')).toBe(false);
  expect(isValidUrl('https://')).toBe(false);
  expect(isValidUrl('https://a b.fr')).toBe(false);
  expect(isValidUrl('')).toBe(false);
});

test('isValidPrice accepte les nombres, virgule comprise', () => {
  expect(isValidPrice('12')).toBe(true);
  expect(isValidPrice('12.5')).toBe(true);
  expect(isValidPrice('12,5')).toBe(true);
  expect(isValidPrice('0')).toBe(true);
});

test('isValidPrice refuse le texte, le vide et les négatifs', () => {
  expect(isValidPrice('abc')).toBe(false);
  expect(isValidPrice('')).toBe(false);
  expect(isValidPrice('-3')).toBe(false);
});
