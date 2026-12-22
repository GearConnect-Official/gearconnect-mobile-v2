import { formatEventDay, formatEventTime, formatFeedTime, formatLongDate } from './dateUtils';

// Dates construites en heure locale pour que les tests ne dépendent pas du fuseau.
const now = new Date(2026, 9, 18, 18, 0);

describe('formatFeedTime', () => {
  test("affiche l'heure pour un post du jour", () => {
    expect(formatFeedTime(new Date(2026, 9, 18, 14, 32).toISOString(), now)).toBe('14:32');
  });

  test('complète les heures et minutes à deux chiffres', () => {
    expect(formatFeedTime(new Date(2026, 9, 18, 9, 5).toISOString(), now)).toBe('09:05');
  });

  test('affiche le jour et le mois pour un post plus ancien', () => {
    expect(formatFeedTime(new Date(2026, 9, 17, 23, 59).toISOString(), now)).toBe('17 OCT');
  });

  test('renvoie une chaîne vide pour une date invalide', () => {
    expect(formatFeedTime('pas-une-date', now)).toBe('');
  });
});

describe('formatEventDay', () => {
  test('découpe la date en jour de semaine, jour et mois', () => {
    expect(formatEventDay(new Date(2026, 9, 17, 8, 30).toISOString())).toEqual({
      weekday: 'SAM',
      day: '17',
      month: 'OCT',
    });
  });
});

describe('formatEventTime', () => {
  test("formate l'heure à la française", () => {
    expect(formatEventTime(new Date(2026, 9, 17, 8, 30).toISOString())).toBe('8 h 30');
  });
});

describe('formatLongDate', () => {
  test('écrit la date en toutes lettres', () => {
    expect(formatLongDate(new Date(2026, 11, 22, 10).toISOString())).toBe('22 décembre 2026');
  });

  test('renvoie une chaîne vide si la date est invalide', () => {
    expect(formatLongDate('pas-une-date')).toBe('');
  });
});
