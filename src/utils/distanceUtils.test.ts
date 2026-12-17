import { formatDistanceKm } from './distanceUtils';

describe('formatDistanceKm', () => {
  test('arrondit au dixième avec une virgule', () => {
    expect(formatDistanceKm(3.24)).toBe('3,2 KM');
  });

  test('garde le zéro des distances rondes', () => {
    expect(formatDistanceKm(12)).toBe('12,0 KM');
  });
});
