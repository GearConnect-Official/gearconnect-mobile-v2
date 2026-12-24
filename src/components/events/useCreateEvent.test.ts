import { act, renderHook } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Platform } from 'react-native';
import {
  addEventTag,
  createEvent,
  createRelatedProduct,
  createTag,
  getTags,
  uploadEventMedia,
} from '@/services/api/eventService';
import { searchUsers } from '@/services/api/userService';
import { getDefaultEndDate } from '@/utils/eventUtils';
import { useCreateEvent } from './useCreateEvent';

jest.mock('@/services/api/eventService', () => ({
  createEvent: jest.fn(),
  getTags: jest.fn(),
  createTag: jest.fn(),
  addEventTag: jest.fn(),
  createRelatedProduct: jest.fn(),
  uploadEventMedia: jest.fn(),
}));

jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

jest.mock('@/services/api/userService', () => ({
  searchUsers: jest.fn(),
}));

jest.mock('expo-location', () => ({
  geocodeAsync: jest.fn(),
  requestForegroundPermissionsAsync: jest.fn(),
}));

const mockGetToken = jest.fn();
jest.mock('@clerk/expo', () => ({
  useAuth: () => ({ getToken: mockGetToken }),
}));

const mockBack = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ back: mockBack }),
}));

beforeEach(() => {
  jest.resetAllMocks();
  mockGetToken.mockResolvedValue('token-abc');
  (getTags as jest.Mock).mockResolvedValue([{ id: 1, name: 'Rallye', createdAt: '' }]);
  (Location.geocodeAsync as jest.Mock).mockResolvedValue([{ latitude: 43.25, longitude: 5.36 }]);
  (ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock).mockResolvedValue({
    granted: true,
  });
});

const EVENT_DATE = new Date('2026-08-01T14:30:00.000Z');

/** Remplit les champs obligatoires et valide l'adresse. */
async function fillRequired(result: { current: ReturnType<typeof useCreateEvent> }) {
  await act(async () => {
    result.current.setName('Rallye');
    result.current.setDate(EVENT_DATE);
    result.current.setAddress('Circuit Paul Ricard');
  });
  await act(async () => {
    await result.current.geocodeAddress();
  });
}

// --- geocodeAddress ---

test("modifier l'adresse invalide le géocodage précédent", async () => {
  const { result } = await renderHook(() => useCreateEvent());

  await act(async () => {
    result.current.setAddress('Marseille');
  });
  await act(async () => {
    await result.current.geocodeAddress();
  });
  await act(async () => {
    result.current.setAddress('Lyon');
  });

  expect(result.current.latitude).toBeNull();
  expect(result.current.longitude).toBeNull();
});

test('geocodeAddress met à jour latitude et longitude', async () => {
  (Location.geocodeAsync as jest.Mock).mockResolvedValue([{ latitude: 43.25, longitude: 5.36 }]);

  const { result } = await renderHook(() => useCreateEvent());

  await act(async () => {
    result.current.setAddress('Marseille');
  });
  await act(async () => {
    await result.current.geocodeAddress();
  });

  expect(result.current.latitude).toBe(43.25);
  expect(result.current.longitude).toBe(5.36);
  expect(result.current.error).toBeUndefined();
});

test('geocodeAddress — adresse introuvable affiche une erreur', async () => {
  (Location.geocodeAsync as jest.Mock).mockResolvedValue([]);

  const { result } = await renderHook(() => useCreateEvent());

  await act(async () => {
    result.current.setAddress('xyzabc123');
  });
  await act(async () => {
    await result.current.geocodeAddress();
  });

  expect(result.current.latitude).toBeNull();
  expect(result.current.error).toMatch(/introuvable/i);
});

describe('geocodeAddress sur Android', () => {
  beforeEach(() => {
    jest.replaceProperty(Platform, 'OS', 'android');
  });
  afterEach(() => {
    jest.restoreAllMocks();
  });

  async function geocode(status: string) {
    (Location.requestForegroundPermissionsAsync as jest.Mock).mockResolvedValue({ status });
    const { result } = await renderHook(() => useCreateEvent());
    await act(async () => {
      result.current.setAddress('Marseille');
    });
    await act(async () => {
      await result.current.geocodeAddress();
    });
    return result;
  }

  test("localisation autorisée : l'adresse est validée", async () => {
    const result = await geocode('granted');

    expect(result.current.latitude).toBe(43.25);
    expect(result.current.error).toBeUndefined();
  });

  test("localisation refusée : l'explique, sans chercher l'adresse", async () => {
    const result = await geocode('denied');

    expect(Location.geocodeAsync).not.toHaveBeenCalled();
    expect(result.current.latitude).toBeNull();
    expect(result.current.error).toMatch(/autorise la localisation/i);
    expect(result.current.isGeocoding).toBe(false);
  });
});

test('geocodeAddress — erreur réseau affiche une erreur', async () => {
  (Location.geocodeAsync as jest.Mock).mockRejectedValue(new Error('network'));

  const { result } = await renderHook(() => useCreateEvent());

  await act(async () => {
    result.current.setAddress('Paris');
  });
  await act(async () => {
    await result.current.geocodeAddress();
  });

  expect(result.current.latitude).toBeNull();
  expect(result.current.error).toMatch(/géocoder/i);
});

// --- submit : validation ---

async function submitAndExpectError(
  setup: (r: { current: ReturnType<typeof useCreateEvent> }) => Promise<void> | void,
  message: RegExp,
) {
  const { result } = await renderHook(() => useCreateEvent());
  await setup(result);
  await act(async () => {
    await result.current.submit();
  });
  expect(result.current.error).toMatch(message);
  expect(createEvent).not.toHaveBeenCalled();
}

test("submit — nom manquant bloque l'envoi", async () => {
  await submitAndExpectError(async (r) => {
    await act(async () => {
      r.current.setDate(EVENT_DATE);
      r.current.setAddress('Paris');
    });
    await act(async () => {
      await r.current.geocodeAddress();
    });
  }, /nom.*requis/i);
});

test("submit — date manquante bloque l'envoi", async () => {
  await submitAndExpectError(async (r) => {
    await act(async () => {
      r.current.setName('Rallye');
      r.current.setAddress('Paris');
    });
    await act(async () => {
      await r.current.geocodeAddress();
    });
  }, /date.*requise/i);
});

test("submit — adresse non validée bloque l'envoi", async () => {
  await submitAndExpectError(async (r) => {
    await act(async () => {
      r.current.setName('Rallye');
      r.current.setDate(EVENT_DATE);
      r.current.setAddress('Paris');
    });
  }, /adresse.*validée/i);
});

test("submit — site invalide bloque l'envoi", async () => {
  await submitAndExpectError(async (r) => {
    await fillRequired(r);
    await act(async () => {
      r.current.setWebsite('pas une url');
    });
  }, /site.*URL/i);
});

test("submit — billetterie invalide bloque l'envoi", async () => {
  await submitAndExpectError(async (r) => {
    await fillRequired(r);
    await act(async () => {
      r.current.setUrlTicket('billets');
    });
  }, /billetterie.*URL/i);
});

test('submit — token null affiche session expirée', async () => {
  mockGetToken.mockResolvedValue(null);
  const { result } = await renderHook(() => useCreateEvent());
  await fillRequired(result);

  await act(async () => {
    await result.current.submit();
  });

  expect(result.current.error).toMatch(/session/i);
  expect(createEvent).not.toHaveBeenCalled();
});

// --- submit : envoi ---

test('submit — champs obligatoires seuls : fin de journée par défaut, sans creatorId', async () => {
  (createEvent as jest.Mock).mockResolvedValue({ id: 99 });
  const { result } = await renderHook(() => useCreateEvent());
  await fillRequired(result);

  await act(async () => {
    await result.current.submit();
  });

  expect(createEvent).toHaveBeenCalledWith(
    {
      name: 'Rallye',
      date: EVENT_DATE.toISOString(),
      endDate: getDefaultEndDate(EVENT_DATE).toISOString(),
      location: 'Circuit Paul Ricard',
      latitude: 43.25,
      longitude: 5.36,
    },
    'token-abc',
  );
  expect(addEventTag).not.toHaveBeenCalled();
  expect(createRelatedProduct).not.toHaveBeenCalled();
  expect(mockBack).toHaveBeenCalled();
  expect(result.current.error).toBeUndefined();
});

test('submit — envoie les champs optionnels remplis', async () => {
  (createEvent as jest.Mock).mockResolvedValue({ id: 99 });
  const { result } = await renderHook(() => useCreateEvent());
  await fillRequired(result);
  await act(async () => {
    result.current.setDescription('  Une belle course ');
    result.current.setWebsite('https://orga.fr');
    result.current.setUrlTicket('https://billets.fr');
    result.current.setSponsors('Total, Michelin');
  });
  await act(async () => {
    result.current.setFreeOrganizerName('Club local');
  });
  await act(async () => {
    result.current.addFreeOrganizer();
  });

  await act(async () => {
    await result.current.submit();
  });

  expect(createEvent).toHaveBeenCalledWith(
    expect.objectContaining({
      description: 'Une belle course',
      website: 'https://orga.fr',
      urlTicket: 'https://billets.fr',
      sponsors: 'Total, Michelin',
      organizers: [{ userId: null, name: 'Club local' }],
    }),
    'token-abc',
  );
});

test("submit — erreur API (403 non certifié) affiche le message de l'API", async () => {
  (createEvent as jest.Mock).mockRejectedValue(
    new Error('Seules les personnes certifiées peuvent créer un événement'),
  );
  const { result } = await renderHook(() => useCreateEvent());
  await fillRequired(result);

  await act(async () => {
    await result.current.submit();
  });

  expect(result.current.error).toBe('Seules les personnes certifiées peuvent créer un événement');
  expect(mockBack).not.toHaveBeenCalled();
});

// --- organisateurs ---

test("organisateurs — recherche puis ajout d'un membre, sans doublon", async () => {
  (searchUsers as jest.Mock).mockResolvedValue([
    { id: 5, username: 'pilote', name: 'Pilote', profilePicture: null, isVerify: true },
  ]);
  const { result } = await renderHook(() => useCreateEvent());

  await act(async () => {
    result.current.setOrganizerQuery('pil');
  });
  await act(async () => {
    await result.current.searchOrganizers();
  });
  expect(searchUsers).toHaveBeenCalledWith('pil', 'token-abc');

  await act(async () => {
    result.current.addMemberOrganizer(result.current.organizerResults[0]);
  });
  expect(result.current.organizers).toEqual([{ userId: 5, name: 'Pilote' }]);

  await act(async () => {
    result.current.addMemberOrganizer({
      id: 5,
      username: 'pilote',
      name: 'Pilote',
      profilePicture: null,
      isVerify: true,
    });
  });
  expect(result.current.organizers).toHaveLength(1);
  expect(result.current.error).toMatch(/déjà organisateur/i);
});

// --- tags et produits ---

test('submit — rattache les tags existants et nouveaux puis crée les produits', async () => {
  (createEvent as jest.Mock).mockResolvedValue({ id: 99 });
  (createTag as jest.Mock).mockResolvedValue({ id: 2, name: 'Drift', createdAt: '' });
  const { result } = await renderHook(() => useCreateEvent());
  await fillRequired(result);

  await act(async () => {
    result.current.toggleTag(1);
    result.current.setNewTagName('Drift');
  });
  await act(async () => {
    result.current.addNewTag();
  });
  await act(async () => {
    result.current.updateProductDraft('name', 'Casque');
  });
  await act(async () => {
    result.current.updateProductDraft('price', '99,9');
  });
  await act(async () => {
    result.current.updateProductDraft('link', 'https://shop.fr/casque');
  });
  await act(async () => {
    result.current.addProduct();
  });
  await act(async () => {
    await result.current.submit();
  });

  expect(createTag).toHaveBeenCalledWith('Drift', 'token-abc');
  expect(addEventTag).toHaveBeenCalledWith(99, 1, 'token-abc');
  expect(addEventTag).toHaveBeenCalledWith(99, 2, 'token-abc');
  expect(createRelatedProduct).toHaveBeenCalledWith(
    { name: 'Casque', price: 99.9, link: 'https://shop.fr/casque', eventId: 99 },
    'token-abc',
  );
  expect(mockBack).toHaveBeenCalled();
});

test('addProduct — refuse un prix non numérique ou un lien invalide', async () => {
  const { result } = await renderHook(() => useCreateEvent());

  await act(async () => {
    result.current.updateProductDraft('name', 'Casque');
  });
  await act(async () => {
    result.current.updateProductDraft('price', 'gratuit');
  });
  await act(async () => {
    result.current.updateProductDraft('link', 'https://shop.fr');
  });
  await act(async () => {
    result.current.addProduct();
  });
  expect(result.current.error).toMatch(/prix/i);
  expect(result.current.products).toHaveLength(0);

  await act(async () => {
    result.current.updateProductDraft('price', '10');
  });
  await act(async () => {
    result.current.updateProductDraft('link', 'shop');
  });
  await act(async () => {
    result.current.addProduct();
  });
  expect(result.current.error).toMatch(/lien/i);
  expect(result.current.products).toHaveLength(0);
});

test("submit — échec d'un produit : événement non recréé, échec signalé, retry ciblé", async () => {
  (createEvent as jest.Mock).mockResolvedValue({ id: 99 });
  (createRelatedProduct as jest.Mock)
    .mockRejectedValueOnce(new Error('403'))
    .mockResolvedValueOnce(undefined);
  const { result } = await renderHook(() => useCreateEvent());
  await fillRequired(result);
  await act(async () => {
    result.current.updateProductDraft('name', 'Casque');
  });
  await act(async () => {
    result.current.updateProductDraft('price', '10');
  });
  await act(async () => {
    result.current.updateProductDraft('link', 'https://shop.fr');
  });
  await act(async () => {
    result.current.addProduct();
  });

  await act(async () => {
    await result.current.submit();
  });

  expect(result.current.error).toMatch(/créé.*produit « Casque »/i);
  expect(mockBack).not.toHaveBeenCalled();

  await act(async () => {
    await result.current.submit();
  });

  expect(createEvent).toHaveBeenCalledTimes(1);
  expect(createRelatedProduct).toHaveBeenCalledTimes(2);
  expect(mockBack).toHaveBeenCalled();
});

// --- messages d'erreur et mise en avant des ajouts ---

test('geocodeAddress — adresse vide affiche une erreur', async () => {
  const { result } = await renderHook(() => useCreateEvent());

  await act(async () => {
    await result.current.geocodeAddress();
  });

  expect(result.current.error).toMatch(/adresse/i);
  expect(Location.geocodeAsync).not.toHaveBeenCalled();
});

test('searchOrganizers — recherche vide affiche une erreur', async () => {
  const { result } = await renderHook(() => useCreateEvent());

  await act(async () => {
    await result.current.searchOrganizers();
  });

  expect(result.current.error).toMatch(/rechercher/i);
  expect(searchUsers).not.toHaveBeenCalled();
});

test("submit — efface l'erreur précédente avant de réessayer", async () => {
  (createEvent as jest.Mock).mockResolvedValue({ id: 99 });
  const { result } = await renderHook(() => useCreateEvent());

  await act(async () => {
    await result.current.submit();
  });
  expect(result.current.error).toMatch(/nom.*requis/i);

  await fillRequired(result);
  await act(async () => {
    await result.current.submit();
  });

  expect(result.current.error).toBeUndefined();
});

test('submit — coupure réseau affiche un message en français', async () => {
  (createEvent as jest.Mock).mockRejectedValue(new TypeError('Network request failed'));
  const { result } = await renderHook(() => useCreateEvent());
  await fillRequired(result);

  await act(async () => {
    await result.current.submit();
  });

  expect(result.current.error).toMatch(/connexion impossible/i);
});

test('les saisies non ajoutées sont signalées pour mettre en avant les boutons', async () => {
  const { result } = await renderHook(() => useCreateEvent());
  expect(result.current.hasPendingOrganizer).toBe(false);
  expect(result.current.hasPendingTag).toBe(false);
  expect(result.current.hasPendingProduct).toBe(false);

  await act(async () => {
    result.current.setFreeOrganizerName('Club');
    result.current.setNewTagName('Drift');
    result.current.updateProductDraft('name', 'Casque');
  });

  expect(result.current.hasPendingOrganizer).toBe(true);
  expect(result.current.hasPendingTag).toBe(true);
  expect(result.current.hasPendingProduct).toBe(true);

  await act(async () => {
    result.current.addNewTag();
  });
  expect(result.current.hasPendingTag).toBe(false);
});

// --- logo et images ---

/** Fait renvoyer ces fichiers par la galerie au prochain appel. */
function mockGalleryPick(uris: string[]) {
  (ImagePicker.launchImageLibraryAsync as jest.Mock).mockResolvedValueOnce({
    canceled: false,
    assets: uris.map((uri) => ({ uri, width: 100, height: 100 })),
  });
}

test('pickLogo — enregistre le logo choisi, images seulement', async () => {
  mockGalleryPick(['file:///logo.jpg']);
  const { result } = await renderHook(() => useCreateEvent());

  await act(async () => {
    await result.current.pickLogo();
  });

  expect(result.current.logo).toEqual({
    uri: 'file:///logo.jpg',
    type: 'IMAGE',
    width: 100,
    height: 100,
  });
  expect(ImagePicker.launchImageLibraryAsync).toHaveBeenCalledWith(
    expect.objectContaining({ mediaTypes: ['images'], selectionLimit: 1 }),
  );
});

test('pickLogo — annulation du picker ne change rien', async () => {
  (ImagePicker.launchImageLibraryAsync as jest.Mock).mockResolvedValueOnce({ canceled: true });
  const { result } = await renderHook(() => useCreateEvent());

  await act(async () => {
    await result.current.pickLogo();
  });

  expect(result.current.logo).toBeNull();
  expect(result.current.error).toBeUndefined();
});

test('pickImages — permission refusée affiche une erreur', async () => {
  (ImagePicker.requestMediaLibraryPermissionsAsync as jest.Mock).mockResolvedValue({
    granted: false,
  });
  const { result } = await renderHook(() => useCreateEvent());

  await act(async () => {
    await result.current.pickImages();
  });

  expect(result.current.images).toHaveLength(0);
  expect(result.current.error).toMatch(/galerie/i);
  expect(ImagePicker.launchImageLibraryAsync).not.toHaveBeenCalled();
});

test('pickImages — ignore les doublons et plafonne à 10 images', async () => {
  const { result } = await renderHook(() => useCreateEvent());

  mockGalleryPick(['file:///a.jpg', 'file:///b.jpg']);
  await act(async () => {
    await result.current.pickImages();
  });
  mockGalleryPick(['file:///b.jpg', 'file:///c.jpg']);
  await act(async () => {
    await result.current.pickImages();
  });
  expect(result.current.images.map((i) => i.uri)).toEqual([
    'file:///a.jpg',
    'file:///b.jpg',
    'file:///c.jpg',
  ]);

  mockGalleryPick(Array.from({ length: 12 }, (_, i) => `file:///extra-${i}.jpg`));
  await act(async () => {
    await result.current.pickImages();
  });
  expect(result.current.images).toHaveLength(10);

  await act(async () => {
    await result.current.pickImages();
  });
  expect(result.current.error).toMatch(/au plus 10/i);
});

test("removeImage retire l'image choisie", async () => {
  const { result } = await renderHook(() => useCreateEvent());
  mockGalleryPick(['file:///a.jpg', 'file:///b.jpg']);
  await act(async () => {
    await result.current.pickImages();
  });

  await act(async () => {
    result.current.removeImage(0);
  });

  expect(result.current.images.map((i) => i.uri)).toEqual(['file:///b.jpg']);
});

test("submit — envoie le logo et les images avec l'id de l'événement", async () => {
  (createEvent as jest.Mock).mockResolvedValue({ id: 99 });
  const { result } = await renderHook(() => useCreateEvent());
  await fillRequired(result);
  mockGalleryPick(['file:///logo.jpg']);
  await act(async () => {
    await result.current.pickLogo();
  });
  mockGalleryPick(['file:///a.jpg']);
  await act(async () => {
    await result.current.pickImages();
  });

  await act(async () => {
    await result.current.submit();
  });

  expect(uploadEventMedia).toHaveBeenCalledWith(
    99,
    {
      logo: expect.objectContaining({ uri: 'file:///logo.jpg' }),
      images: [expect.objectContaining({ uri: 'file:///a.jpg' })],
    },
    'token-abc',
  );
  expect(mockBack).toHaveBeenCalled();
});

test("submit — sans média, n'appelle pas l'envoi des médias", async () => {
  (createEvent as jest.Mock).mockResolvedValue({ id: 99 });
  const { result } = await renderHook(() => useCreateEvent());
  await fillRequired(result);

  await act(async () => {
    await result.current.submit();
  });

  expect(uploadEventMedia).not.toHaveBeenCalled();
});

test('submit — échec des médias : affiche le message du back, retry avec la sélection actuelle', async () => {
  (createEvent as jest.Mock).mockResolvedValue({ id: 99 });
  (uploadEventMedia as jest.Mock)
    .mockRejectedValueOnce(new Error('Une image dépasse 10 Mo'))
    .mockResolvedValueOnce(undefined);
  const { result } = await renderHook(() => useCreateEvent());
  await fillRequired(result);
  mockGalleryPick(['file:///trop-lourde.jpg', 'file:///ok.jpg']);
  await act(async () => {
    await result.current.pickImages();
  });

  await act(async () => {
    await result.current.submit();
  });

  expect(result.current.error).toMatch(/créé/i);
  expect(result.current.error).toMatch(/Une image dépasse 10 Mo/);
  expect(mockBack).not.toHaveBeenCalled();

  // L'utilisateur retire l'image fautive puis réessaie.
  await act(async () => {
    result.current.removeImage(0);
  });
  await act(async () => {
    await result.current.submit();
  });

  expect(createEvent).toHaveBeenCalledTimes(1);
  expect(uploadEventMedia).toHaveBeenLastCalledWith(
    99,
    { logo: null, images: [expect.objectContaining({ uri: 'file:///ok.jpg' })] },
    'token-abc',
  );
  expect(mockBack).toHaveBeenCalled();
});

test('submit — médias tous retirés après un échec : plus rien à envoyer, on quitte', async () => {
  (createEvent as jest.Mock).mockResolvedValue({ id: 99 });
  (uploadEventMedia as jest.Mock).mockRejectedValueOnce(
    new Error('Seules les images sont acceptées'),
  );
  const { result } = await renderHook(() => useCreateEvent());
  await fillRequired(result);
  mockGalleryPick(['file:///a.jpg']);
  await act(async () => {
    await result.current.pickImages();
  });
  await act(async () => {
    await result.current.submit();
  });
  await act(async () => {
    result.current.removeImage(0);
  });

  await act(async () => {
    await result.current.submit();
  });

  expect(uploadEventMedia).toHaveBeenCalledTimes(1);
  expect(mockBack).toHaveBeenCalled();
});

test("pickImages — accepte une photo lourde : elle est réduite à l'envoi", async () => {
  (ImagePicker.launchImageLibraryAsync as jest.Mock).mockResolvedValueOnce({
    canceled: false,
    assets: [{ uri: 'file:///lourde.jpg', width: 8160, height: 6120, fileSize: 30 * 1024 * 1024 }],
  });
  const { result } = await renderHook(() => useCreateEvent());

  await act(async () => {
    await result.current.pickImages();
  });

  expect(result.current.images).toHaveLength(1);
  expect(result.current.error).toBeUndefined();
});

test('la fin se remplit toute seule : 23 h 59 le jour du début choisi', async () => {
  const { result } = await renderHook(() => useCreateEvent());
  expect(result.current.endDate).toBeNull();

  await act(async () => {
    result.current.setDate(EVENT_DATE);
  });

  expect(result.current.endDate).toEqual(getDefaultEndDate(EVENT_DATE));
});

test('la fin choisie est gardée, une fin avant le début est ignorée', async () => {
  const { result } = await renderHook(() => useCreateEvent());
  await act(async () => {
    result.current.setDate(EVENT_DATE);
  });
  const nextDay = new Date('2026-08-02T14:30:00.000Z');
  await act(async () => {
    result.current.setEndDate(nextDay);
  });
  expect(result.current.endDate).toEqual(nextDay);

  await act(async () => {
    result.current.setEndDate(new Date('2026-07-31T10:00:00.000Z'));
  });
  expect(result.current.endDate).toEqual(getDefaultEndDate(EVENT_DATE));
});

test('décaler le début après la fin choisie remet la fin de journée', async () => {
  const { result } = await renderHook(() => useCreateEvent());
  await act(async () => {
    result.current.setDate(EVENT_DATE);
  });
  await act(async () => {
    result.current.setEndDate(new Date('2026-08-02T14:30:00.000Z'));
  });
  const later = new Date('2026-08-10T09:00:00.000Z');
  await act(async () => {
    result.current.setDate(later);
  });

  expect(result.current.endDate).toEqual(getDefaultEndDate(later));
});

test('submit — envoie la fin choisie quand elle a été modifiée', async () => {
  (createEvent as jest.Mock).mockResolvedValue({ id: 99 });
  const { result } = await renderHook(() => useCreateEvent());
  await fillRequired(result);
  const end = new Date('2026-08-02T14:30:00.000Z');
  await act(async () => {
    result.current.setEndDate(end);
  });

  await act(async () => {
    await result.current.submit();
  });

  expect(createEvent).toHaveBeenCalledWith(
    expect.objectContaining({ endDate: end.toISOString() }),
    'token-abc',
  );
});
