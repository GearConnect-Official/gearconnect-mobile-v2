import type { Event } from '@/types/event.types';

/** Découpe la chaîne de sponsors (« Total, Michelin ») en noms, sans entrées vides. */
export function splitSponsors(sponsors: string | null | undefined): string[] {
  if (!sponsors) return [];
  return sponsors
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean);
}

/** Lien du bouton « Site / Billetterie » : la billetterie d'abord, sinon le site de l'organisateur. */
export function getEventLink(
  event: Pick<Event, 'urlTicket' | 'website'>,
): { url: string; label: string } | null {
  if (event.urlTicket) return { url: event.urlTicket, label: 'Billetterie' };
  if (event.website) return { url: event.website, label: "Site de l'organisateur" };
  return null;
}

/** Prix d'un produit au format français : « 12,50 € ». */
export function formatPrice(price: number): string {
  return `${price.toFixed(2).replace('.', ',')} €`;
}

/** Éléments du carrousel d'un événement : le logo d'abord, puis les images. */
export function getEventCarouselItems(
  event: Pick<Event, 'logo' | 'images'>,
): { uri: string; type: 'IMAGE' }[] {
  return [event.logo, ...(event.images ?? [])]
    .filter((url): url is string => Boolean(url))
    .map((uri) => ({ uri, type: 'IMAGE' }));
}

/** Lien qui ouvre l'app de cartes du téléphone sur un lieu : Plans (iOS) ou l'app de cartes par défaut (Android). */
export function getMapsUrl(
  latitude: number,
  longitude: number,
  label: string,
  os: 'ios' | 'android',
): string {
  const name = encodeURIComponent(label);
  if (os === 'ios') return `https://maps.apple.com/?ll=${latitude},${longitude}&q=${name}`;
  return `geo:${latitude},${longitude}?q=${latitude},${longitude}(${name})`;
}

/** Garde les événements en cours ou à venir : l'API marque les autres avec `finished`. */
export function keepUpcoming<T extends Pick<Event, 'finished'>>(events: T[]): T[] {
  return events.filter((event) => !event.finished);
}

/** Trie du plus proche au plus lointain dans le temps. */
export function sortByDate<T extends Pick<Event, 'date'>>(events: T[]): T[] {
  return [...events].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

/** Fin par défaut d'un événement : 23 h 59 le jour de son début. */
export function getDefaultEndDate(start: Date): Date {
  const end = new Date(start);
  end.setHours(23, 59, 0, 0);
  return end;
}
