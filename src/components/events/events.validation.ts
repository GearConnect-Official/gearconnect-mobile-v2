/** Une URL http(s) sans espace. */
export function isValidUrl(url: string): boolean {
  return /^https?:\/\/[^\s/$.?#][^\s]*$/i.test(url.trim());
}

/** Un prix positif ou nul ; la virgule décimale est acceptée. */
export function isValidPrice(price: string): boolean {
  const normalized = price.trim().replace(',', '.');
  return normalized !== '' && Number.isFinite(Number(normalized)) && Number(normalized) >= 0;
}
