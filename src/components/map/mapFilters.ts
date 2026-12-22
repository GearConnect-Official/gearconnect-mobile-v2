import type { MapMarker } from './useMap';

export type QuickFilter = 'all' | 'weekend' | 'nearby' | 'month';
export type MarkerSort = 'distance' | 'date';

/** Rayon du filtre « proche », en km (aussi utilisé pour le cercle sur la carte). */
export const NEARBY_RADIUS_KM = 25;

/** Filtres rapides affichés sous la recherche, dans l'ordre. */
export const QUICK_FILTERS: { key: QuickFilter; label: string }[] = [
  { key: 'all', label: 'Tous' },
  { key: 'weekend', label: 'Ce week-end' },
  { key: 'nearby', label: `≤ ${NEARBY_RADIUS_KM} km` },
  { key: 'month', label: 'Ce mois' },
];

/** Minuscules sans accents, pour une recherche tolérante (« Évènement » = « evenement »). */
function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/** Début (samedi 0 h) et fin (lundi 0 h) du week-end en cours ou à venir. */
function weekendRange(now: Date): { start: Date; end: Date } {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = start.getDay(); // 0 = dimanche, 6 = samedi
  start.setDate(start.getDate() + (day === 0 ? -1 : 6 - day));
  const end = new Date(start);
  end.setDate(end.getDate() + 2);
  return { start, end };
}

function matchesQuickFilter(marker: MapMarker, filter: QuickFilter, now: Date): boolean {
  const date = new Date(marker.date);
  switch (filter) {
    case 'weekend': {
      const { start, end } = weekendRange(now);
      return date >= start && date < end;
    }
    case 'nearby':
      return marker.distanceKm !== null && marker.distanceKm <= NEARBY_RADIUS_KM;
    case 'month':
      return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
    default:
      return true;
  }
}

/** Garde les événements qui correspondent à la recherche (nom ou lieu) et au filtre rapide. */
export function filterMarkers(
  markers: MapMarker[],
  query: string,
  filter: QuickFilter,
  now: Date = new Date(),
): MapMarker[] {
  const search = normalize(query.trim());
  return markers.filter(
    (m) =>
      (search === '' || normalize(`${m.title} ${m.location}`).includes(search)) &&
      matchesQuickFilter(m, filter, now),
  );
}

/** Trie les événements du plus proche au plus loin, ou du plus tôt au plus tard (aussi si la distance est inconnue). */
export function sortMarkers(markers: MapMarker[], sort: MarkerSort): MapMarker[] {
  return [...markers].sort((a, b) =>
    sort === 'distance' && a.distanceKm !== null && b.distanceKm !== null
      ? a.distanceKm - b.distanceKm
      : new Date(a.date).getTime() - new Date(b.date).getTime(),
  );
}

/** Clé d'un emplacement : coordonnées arrondies à ~1 m, pour regrouper les événements au même endroit. */
export function locationKey(marker: MapMarker): string {
  return `${marker.latitude.toFixed(5)},${marker.longitude.toFixed(5)}`;
}

/**
 * Regroupe les événements situés au même endroit, dans l'ordre de la liste.
 * Leurs pins seraient superposés : on n'en affiche qu'un par groupe.
 */
export function groupByLocation(markers: MapMarker[]): MapMarker[][] {
  const groups = new Map<string, MapMarker[]>();
  for (const marker of markers) {
    const key = locationKey(marker);
    const group = groups.get(key);
    if (group) {
      group.push(marker);
    } else {
      groups.set(key, [marker]);
    }
  }
  return [...groups.values()];
}
