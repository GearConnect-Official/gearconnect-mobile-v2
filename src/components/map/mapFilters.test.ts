import { filterMarkers, groupByLocation, sortMarkers } from './mapFilters';
import type { MapMarker } from './useMap';

function marker(id: string, title: string, date: string, distanceKm: number | null): MapMarker {
  return {
    id,
    title,
    location: 'Circuit de Nevers',
    date,
    distanceKm,
    latitude: 0,
    longitude: 0,
    participantCount: 0,
  };
}

// Mercredi 16 décembre 2026, 12 h
const NOW = new Date(2026, 11, 16, 12);

const trackday = marker('1', 'Trackday Magny-Cours', new Date(2026, 11, 19, 9).toISOString(), 3);
const karting = marker('2', 'Roulage karting', new Date(2026, 11, 22, 10).toISOString(), 30);
const coupe = marker('3', 'Coupe de France', new Date(2027, 0, 9, 9).toISOString(), 12);
const all = [trackday, karting, coupe];

describe('filterMarkers', () => {
  test('« Tous » sans recherche garde tout', () => {
    expect(filterMarkers(all, '', 'all', NOW)).toEqual(all);
  });

  test('la recherche ignore la casse et les accents, sur le nom et le lieu', () => {
    expect(filterMarkers(all, 'MAGNY', 'all', NOW)).toEqual([trackday]);
    expect(filterMarkers(all, 'nevers', 'all', NOW)).toEqual(all);
    expect(
      filterMarkers([marker('4', 'Épreuve', NOW.toISOString(), 1)], 'epreuve', 'all', NOW),
    ).toHaveLength(1);
  });

  test('« Ce week-end » garde le samedi et le dimanche à venir', () => {
    expect(filterMarkers(all, '', 'weekend', NOW)).toEqual([trackday]);
  });

  test('« ≤ 25 km » garde les événements proches', () => {
    expect(filterMarkers(all, '', 'nearby', NOW)).toEqual([trackday, coupe]);
  });

  test('« ≤ 25 km » écarte les événements dont la distance est inconnue', () => {
    expect(filterMarkers([{ ...trackday, distanceKm: null }], '', 'nearby', NOW)).toEqual([]);
  });

  test('« Ce mois » garde le mois en cours', () => {
    expect(filterMarkers(all, '', 'month', NOW)).toEqual([trackday, karting]);
  });
});

describe('sortMarkers', () => {
  test('trie par distance', () => {
    expect(sortMarkers(all, 'distance').map((m) => m.id)).toEqual(['1', '3', '2']);
  });

  test('trie par date quand les distances sont inconnues', () => {
    const unknown = [coupe, karting, trackday].map((m) => ({ ...m, distanceKm: null }));
    expect(sortMarkers(unknown, 'distance').map((m) => m.id)).toEqual(['1', '2', '3']);
  });

  test('trie par date', () => {
    expect(sortMarkers([coupe, karting, trackday], 'date').map((m) => m.id)).toEqual([
      '1',
      '2',
      '3',
    ]);
  });
});

describe('groupByLocation', () => {
  /** Même événement de base, placé aux coordonnées voulues. */
  function at(id: string, latitude: number, longitude: number): MapMarker {
    return { ...marker(id, `Événement ${id}`, NOW.toISOString(), 1), latitude, longitude };
  }

  test('regroupe les événements au même endroit', () => {
    const a = at('1', 47.2, 3.16);
    const b = at('2', 47.2, 3.16);
    // Écart à la 8e décimale : même endroit une fois arrondi au mètre.
    const c = at('3', 47.20000001, 3.16000001);
    expect(groupByLocation([a, b, c])).toEqual([[a, b, c]]);
  });

  test('sépare les endroits différents', () => {
    const nevers = at('1', 47.2, 3.16);
    const monaco = at('2', 43.73, 7.42);
    expect(groupByLocation([nevers, monaco])).toEqual([[nevers], [monaco]]);
  });

  test("garde l'ordre de la liste, dans les groupes et entre eux", () => {
    const a = at('1', 47.2, 3.16);
    const b = at('2', 43.73, 7.42);
    const c = at('3', 47.2, 3.16);
    expect(groupByLocation([a, b, c])).toEqual([[a, c], [b]]);
  });

  test('liste vide : aucun groupe', () => {
    expect(groupByLocation([])).toEqual([]);
  });
});
