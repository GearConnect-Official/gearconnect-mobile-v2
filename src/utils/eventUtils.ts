import type { Event, EventReview } from '@/types/event.types';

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

/** Note moyenne (arrondie à 0,1) et nombre d'avis ; moyenne nulle s'il n'y a aucun avis. */
export function getReviewSummary(reviews: Pick<EventReview, 'note'>[]): {
  average: number;
  count: number;
} {
  if (reviews.length === 0) return { average: 0, count: 0 };
  const total = reviews.reduce((sum, review) => sum + review.note, 0);
  return { average: Math.round((total / reviews.length) * 10) / 10, count: reviews.length };
}

/** Note affichée avec une virgule : « 4,3 / 5 ». */
export function formatRating(average: number): string {
  return `${average.toFixed(1).replace('.', ',')} / 5`;
}
