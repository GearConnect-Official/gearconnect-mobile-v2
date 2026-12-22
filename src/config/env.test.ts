import { canShowNativeMap, PROD_API_URL, resolveApiUrl } from './env';

describe('resolveApiUrl', () => {
  it('utilise le back de prod en HTTPS en release sans URL fournie', () => {
    expect(resolveApiUrl(undefined, false)).toBe(PROD_API_URL);
  });

  it('ignore une URL http en release (ex. .env de dev embarqué par erreur)', () => {
    expect(resolveApiUrl('http://192.0.2.10:9000/api', false)).toBe(PROD_API_URL);
  });

  it('garde une URL https en release (ex. préprod) sans slash final', () => {
    expect(resolveApiUrl('https://preprod.gearconnect.fr/api/', false)).toBe(
      'https://preprod.gearconnect.fr/api',
    );
  });

  it('utilise le .env en dev, même en http (back local)', () => {
    expect(resolveApiUrl('http://192.168.1.12:3001/api', true)).toBe(
      'http://192.168.1.12:3001/api',
    );
  });

  it('se rabat sur le back de prod en dev sans .env', () => {
    expect(resolveApiUrl(undefined, true)).toBe(PROD_API_URL);
    expect(resolveApiUrl('  ', true)).toBe(PROD_API_URL);
  });
});

describe('canShowNativeMap', () => {
  it('iOS : toujours, Apple Maps n’a pas besoin de clé', () => {
    expect(canShowNativeMap('ios', undefined)).toBe(true);
  });

  it('Android : seulement avec une clé Google Maps', () => {
    expect(canShowNativeMap('android', 'une-cle')).toBe(true);
    expect(canShowNativeMap('android', undefined)).toBe(false);
    expect(canShowNativeMap('android', '  ')).toBe(false);
  });

  it('web : jamais, expo-maps ne le gère pas', () => {
    expect(canShowNativeMap('web', 'une-cle')).toBe(false);
  });
});
