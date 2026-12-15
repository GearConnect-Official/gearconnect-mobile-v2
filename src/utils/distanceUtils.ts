/** Distance affichée sur la carte : 3.24 -> « 3,2 KM ». */
export function formatDistanceKm(km: number): string {
  return `${km.toFixed(1).replace('.', ',')} KM`;
}
