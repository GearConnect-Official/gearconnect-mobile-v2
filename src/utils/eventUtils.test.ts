import {
  formatPrice,
  getEventCarouselItems,
  getDefaultEndDate,
  getEventLink,
  getMapsUrl,
  keepUpcoming,
  sortByDate,
  splitSponsors,
} from './eventUtils';

describe('splitSponsors', () => {
  test('découpe sur les virgules et retire les espaces', () => {
    expect(splitSponsors('Total, Michelin ,Sparco')).toEqual(['Total', 'Michelin', 'Sparco']);
  });

  test('ignore les entrées vides', () => {
    expect(splitSponsors('Total,, ,')).toEqual(['Total']);
  });

  test('renvoie une liste vide si rien', () => {
    expect(splitSponsors(null)).toEqual([]);
    expect(splitSponsors('')).toEqual([]);
  });
});

describe('getEventLink', () => {
  test('préfère la billetterie au site', () => {
    expect(getEventLink({ urlTicket: 'https://t.fr', website: 'https://s.fr' })).toEqual({
      url: 'https://t.fr',
      label: 'Billetterie',
    });
  });

  test('retombe sur le site sans billetterie', () => {
    expect(getEventLink({ urlTicket: null, website: 'https://s.fr' })?.url).toBe('https://s.fr');
  });

  test('renvoie null sans aucun lien', () => {
    expect(getEventLink({ urlTicket: null, website: undefined })).toBeNull();
  });
});

test('formatPrice affiche deux décimales avec une virgule', () => {
  expect(formatPrice(12.5)).toBe('12,50 €');
  expect(formatPrice(3)).toBe('3,00 €');
});

describe('getEventCarouselItems', () => {
  test('place le logo avant les images', () => {
    expect(getEventCarouselItems({ logo: 'logo.png', images: ['a.png', 'b.png'] })).toEqual([
      { uri: 'logo.png', type: 'IMAGE' },
      { uri: 'a.png', type: 'IMAGE' },
      { uri: 'b.png', type: 'IMAGE' },
    ]);
  });

  test('renvoie une liste vide sans média', () => {
    expect(getEventCarouselItems({ logo: null, images: undefined })).toEqual([]);
  });
});

describe('getMapsUrl', () => {
  test('iOS : lien Plans avec coordonnées et nom encodé', () => {
    expect(getMapsUrl(48.85, 2.35, 'Circuit de Pontoise', 'ios')).toBe(
      'https://maps.apple.com/?ll=48.85,2.35&q=Circuit%20de%20Pontoise',
    );
  });

  test('Android : lien geo avec épingle nommée', () => {
    expect(getMapsUrl(48.85, 2.35, 'Circuit', 'android')).toBe(
      'geo:48.85,2.35?q=48.85,2.35(Circuit)',
    );
  });
});

test('keepUpcoming écarte les événements terminés', () => {
  const events = [{ id: 1, finished: true }, { id: 2, finished: false }, { id: 3 }];
  expect(keepUpcoming(events).map((e) => e.id)).toEqual([2, 3]);
});

test('sortByDate commence par la date la plus proche, sans modifier la liste', () => {
  const events = [
    { id: 1, date: '2027-05-01T10:00:00Z' },
    { id: 2, date: '2027-01-10T10:00:00Z' },
    { id: 3, date: '2027-03-20T10:00:00Z' },
  ];
  expect(sortByDate(events).map((e) => e.id)).toEqual([2, 3, 1]);
  expect(events.map((e) => e.id)).toEqual([1, 2, 3]);
});

test('getDefaultEndDate : 23 h 59 le jour du début, sans modifier la date reçue', () => {
  const start = new Date(2027, 5, 11, 14, 0);
  expect(getDefaultEndDate(start)).toEqual(new Date(2027, 5, 11, 23, 59));
  expect(start).toEqual(new Date(2027, 5, 11, 14, 0));
});
