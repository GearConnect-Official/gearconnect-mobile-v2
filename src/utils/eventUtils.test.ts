import {
  formatPrice,
  getEventCarouselItems,
  getEventLink,
  getMapsUrl,
  formatRating,
  getReviewSummary,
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

describe('getReviewSummary', () => {
  test('sans avis : moyenne nulle et zéro avis', () => {
    expect(getReviewSummary([])).toEqual({ average: 0, count: 0 });
  });

  test('moyenne arrondie à une décimale', () => {
    expect(getReviewSummary([{ note: 5 }, { note: 4 }, { note: 4 }])).toEqual({
      average: 4.3,
      count: 3,
    });
  });
});

test('formatRating affiche la note avec une virgule', () => {
  expect(formatRating(4.3)).toBe('4,3 / 5');
  expect(formatRating(5)).toBe('5,0 / 5');
});
