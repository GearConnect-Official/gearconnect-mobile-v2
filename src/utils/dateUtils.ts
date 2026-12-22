const WEEKDAYS = ['DIM', 'LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM'];
const MONTHS = [
  'JAN',
  'FÉV',
  'MAR',
  'AVR',
  'MAI',
  'JUIN',
  'JUIL',
  'AOÛT',
  'SEPT',
  'OCT',
  'NOV',
  'DÉC',
];

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Heure affichée sous un post : « 14:32 » le jour même, « 18 OCT » sinon. */
export function formatFeedTime(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  if (isSameDay(date, now)) return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** Date en toutes lettres : « 22 décembre 2026 ». */
export function formatLongDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Bloc date d'un événement : jour de la semaine, jour du mois et mois abrégés. */
export function formatEventDay(iso: string): { weekday: string; day: string; month: string } {
  const date = new Date(iso);
  return {
    weekday: WEEKDAYS[date.getDay()],
    day: String(date.getDate()),
    month: MONTHS[date.getMonth()],
  };
}

/** Heure d'un événement au format français : « 8 h 30 ». */
export function formatEventTime(iso: string): string {
  const date = new Date(iso);
  return `${date.getHours()} h ${pad(date.getMinutes())}`;
}
