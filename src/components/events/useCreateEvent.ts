import { useAuth } from '@clerk/expo';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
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
import type { CreateEventInput, EventMediaInput, EventOrganizer, Tag } from '@/types/event.types';
import type { SelectedMedia } from '@/types/post.types';
import type { UserSearchResult } from '@/types/user.types';
import { getDefaultEndDate } from '@/utils/eventUtils';
import { isValidPrice, isValidUrl } from './events.validation';

/** Produit saisi dans le formulaire ; le prix reste une chaîne jusqu'à l'envoi. */
interface ProductDraft {
  name: string;
  price: string;
  link: string;
}

/** Tag à rattacher ; `id` est null tant que le tag n'existe pas côté back. */
interface PendingTag {
  id: number | null;
  name: string;
}

/** Ce qu'il reste à enregistrer après la création de l'événement. */
interface ExtrasWork {
  tags: PendingTag[];
  products: ProductDraft[];
  media: EventMediaInput | null;
}

const EMPTY_PRODUCT: ProductDraft = { name: '', price: '', link: '' };

/** Nombre max d'images par événement, logo non compris (limite du back). */
const MAX_EVENT_IMAGES = 10;

/** Ouvre la galerie (images seulement). Les images trop lourdes sont réduites à l'envoi. */
async function pickImagesFromGallery(limit: number): Promise<SelectedMedia[]> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error("Autorise l'accès à la galerie pour ajouter des images.");
  }
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.8,
    allowsMultipleSelection: limit > 1,
    selectionLimit: limit,
  });
  if (result.canceled) return [];
  return result.assets.map((asset) => ({
    uri: asset.uri,
    type: 'IMAGE',
    width: asset.width,
    height: asset.height,
  }));
}

/** Message affiché pour une erreur : une coupure réseau est traduite, le reste vient de l'API. */
function toErrorMessage(e: unknown, fallback: string): string {
  if (!(e instanceof Error)) return fallback;
  if (e instanceof TypeError || /network|failed to fetch/i.test(e.message)) {
    return 'Connexion impossible. Vérifie ta connexion internet.';
  }
  return e.message;
}

/** Ce qui a échoué à l'étape 2 ; `mediaError` est le message de l'API pour le logo et les images. */
interface FailedExtras extends ExtrasWork {
  mediaError: string | null;
}

/** Rattache les tags, crée les produits puis envoie les médias ; renvoie ce qui a échoué. */
async function saveExtras(eventId: number, work: ExtrasWork, token: string): Promise<FailedExtras> {
  const failed: FailedExtras = { tags: [], products: [], media: null, mediaError: null };

  for (const tag of work.tags) {
    let current = tag;
    try {
      let tagId = current.id;
      if (tagId === null) {
        tagId = (await createTag(current.name, token)).id;
        current = { id: tagId, name: current.name };
      }
      await addEventTag(eventId, tagId, token);
    } catch {
      failed.tags.push(current);
    }
  }

  for (const product of work.products) {
    try {
      await createRelatedProduct(
        {
          name: product.name.trim(),
          price: Number(product.price.trim().replace(',', '.')),
          link: product.link.trim(),
          eventId,
        },
        token,
      );
    } catch {
      failed.products.push(product);
    }
  }

  if (work.media) {
    try {
      await uploadEventMedia(eventId, work.media, token);
    } catch (e) {
      failed.media = work.media;
      failed.mediaError = toErrorMessage(e, "L'envoi a échoué.");
    }
  }

  return failed;
}

/** Logique du formulaire de création d'événement : saisie, validation et envoi en deux étapes. */
export function useCreateEvent() {
  const { getToken } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [date, setDate] = useState<Date | null>(null);
  // Fin choisie par l'utilisateur ; tant qu'elle est absente (ou avant le début), la fin de journée du début s'applique.
  const [customEndDate, setCustomEndDate] = useState<Date | null>(null);
  const endDate = date
    ? customEndDate && customEndDate >= date
      ? customEndDate
      : getDefaultEndDate(date)
    : null;
  const [address, setAddressState] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [description, setDescription] = useState('');
  const [website, setWebsite] = useState('');
  const [urlTicket, setUrlTicket] = useState('');
  const [sponsors, setSponsors] = useState('');

  const [organizers, setOrganizers] = useState<EventOrganizer[]>([]);
  const [organizerQuery, setOrganizerQuery] = useState('');
  const [freeOrganizerName, setFreeOrganizerName] = useState('');
  const [organizerResults, setOrganizerResults] = useState<UserSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [newTags, setNewTags] = useState<string[]>([]);
  const [newTagName, setNewTagName] = useState('');

  const [logo, setLogo] = useState<SelectedMedia | null>(null);
  const [images, setImages] = useState<SelectedMedia[]>([]);

  const [products, setProducts] = useState<ProductDraft[]>([]);
  const [productDraft, setProductDraft] = useState<ProductDraft>(EMPTY_PRODUCT);

  const [isGeocoding, setIsGeocoding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | undefined>();

  // Une fois l'événement créé, on ne le recrée pas : on ne réessaie que ce qui a échoué.
  const [createdEventId, setCreatedEventId] = useState<number | null>(null);
  const [remainingExtras, setRemainingExtras] = useState<ExtrasWork | null>(null);

  useEffect(() => {
    async function loadTags() {
      try {
        const token = await getToken();
        if (!token) return;
        setAvailableTags(await getTags(token));
      } catch {
        setError('Impossible de charger les tags.');
      }
    }
    loadTags();
  }, [getToken]);

  /** Modifier l'adresse invalide le géocodage précédent. */
  function setAddress(value: string) {
    setAddressState(value);
    setLatitude(null);
    setLongitude(null);
  }

  async function geocodeAddress() {
    if (!address.trim()) {
      setError('Saisis une adresse avant de la valider.');
      return;
    }
    setIsGeocoding(true);
    try {
      // Android refuse de chercher une adresse sans l'autorisation de localisation (iOS n'en a pas besoin).
      if (Platform.OS === 'android') {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setError("Autorise la localisation dans les réglages pour valider l'adresse.");
          return;
        }
      }
      const results = await Location.geocodeAsync(address);
      if (results.length === 0) {
        setError('Adresse introuvable. Essaie une adresse plus précise.');
        return;
      }
      setLatitude(results[0].latitude);
      setLongitude(results[0].longitude);
      setError(undefined);
    } catch {
      setError("Impossible de géocoder l'adresse. Essaie une adresse plus précise.");
    } finally {
      setIsGeocoding(false);
    }
  }

  // --- Organisateurs ---

  async function searchOrganizers() {
    if (!organizerQuery.trim()) {
      setError('Saisis un nom ou un pseudo à rechercher.');
      return;
    }
    setIsSearching(true);
    try {
      const token = await getToken();
      if (!token) {
        setError('Session expirée. Reconnecte-toi.');
        return;
      }
      setOrganizerResults(await searchUsers(organizerQuery.trim(), token));
      setError(undefined);
    } catch (e) {
      setError(toErrorMessage(e, 'Impossible de rechercher des membres.'));
    } finally {
      setIsSearching(false);
    }
  }

  function addMemberOrganizer(user: UserSearchResult) {
    if (organizers.some((o) => o.userId === user.id)) {
      setError('Ce membre est déjà organisateur.');
      return;
    }
    setOrganizers([...organizers, { userId: user.id, name: user.name || user.username }]);
    setOrganizerQuery('');
    setOrganizerResults([]);
    setError(undefined);
  }

  function addFreeOrganizer() {
    const organizerName = freeOrganizerName.trim();
    if (!organizerName) return;
    setOrganizers([...organizers, { userId: null, name: organizerName }]);
    setFreeOrganizerName('');
  }

  function removeOrganizer(index: number) {
    setOrganizers(organizers.filter((_, i) => i !== index));
  }

  // --- Tags ---

  function toggleTag(tagId: number) {
    setSelectedTagIds((ids) =>
      ids.includes(tagId) ? ids.filter((id) => id !== tagId) : [...ids, tagId],
    );
  }

  function addNewTag() {
    const tagName = newTagName.trim();
    if (!tagName) return;
    const existing = availableTags.find((t) => t.name.toLowerCase() === tagName.toLowerCase());
    if (existing) {
      setSelectedTagIds((ids) => (ids.includes(existing.id) ? ids : [...ids, existing.id]));
    } else if (!newTags.some((t) => t.toLowerCase() === tagName.toLowerCase())) {
      setNewTags([...newTags, tagName]);
    }
    setNewTagName('');
  }

  function removeNewTag(tagName: string) {
    setNewTags(newTags.filter((t) => t !== tagName));
  }

  // --- Produits liés ---

  function updateProductDraft(field: keyof ProductDraft, value: string) {
    setProductDraft({ ...productDraft, [field]: value });
  }

  function addProduct() {
    if (!productDraft.name.trim()) {
      setError('Le nom du produit est requis.');
      return;
    }
    if (!isValidPrice(productDraft.price)) {
      setError('Le prix du produit doit être un nombre.');
      return;
    }
    if (!isValidUrl(productDraft.link)) {
      setError('Le lien du produit doit être une URL valide (http:// ou https://).');
      return;
    }
    setProducts([...products, productDraft]);
    setProductDraft(EMPTY_PRODUCT);
    setError(undefined);
  }

  function removeProduct(index: number) {
    setProducts(products.filter((_, i) => i !== index));
  }

  // --- Logo et images ---

  async function pickLogo() {
    try {
      const [picked] = await pickImagesFromGallery(1);
      if (picked) setLogo(picked);
    } catch (e) {
      setError(toErrorMessage(e, 'Impossible de choisir le logo.'));
    }
  }

  async function pickImages() {
    const remaining = MAX_EVENT_IMAGES - images.length;
    if (remaining <= 0) {
      setError(`Un événement a au plus ${MAX_EVENT_IMAGES} images.`);
      return;
    }
    try {
      const picked = await pickImagesFromGallery(remaining);
      // Même fichier choisi deux fois : on l'ignore (l'URI sert de clé dans la liste).
      const added = picked.filter((p) => !images.some((image) => image.uri === p.uri));
      setImages([...images, ...added].slice(0, MAX_EVENT_IMAGES));
    } catch (e) {
      setError(toErrorMessage(e, 'Impossible de choisir les images.'));
    }
  }

  function removeImage(index: number) {
    setImages(images.filter((_, i) => i !== index));
  }

  // --- Envoi ---

  /** Valide les champs obligatoires et construit le corps de POST /events, ou renvoie l'erreur. */
  function buildEventInput(): CreateEventInput | string {
    if (!name.trim()) return 'Le nom est requis.';
    if (!date || !endDate) return "La date et l'heure sont requises.";
    if (latitude === null || longitude === null) {
      return "L'adresse est requise et doit être validée.";
    }
    if (website.trim() && !isValidUrl(website)) {
      return "Le site de l'organisateur doit être une URL valide (http:// ou https://).";
    }
    if (urlTicket.trim() && !isValidUrl(urlTicket)) {
      return 'La billetterie doit être une URL valide (http:// ou https://).';
    }

    const data: CreateEventInput = {
      name: name.trim(),
      date: date.toISOString(),
      location: address.trim(),
      latitude,
      longitude,
    };
    data.endDate = endDate.toISOString();
    if (description.trim()) data.description = description.trim();
    if (website.trim()) data.website = website.trim();
    if (urlTicket.trim()) data.urlTicket = urlTicket.trim();
    if (sponsors.trim()) data.sponsors = sponsors.trim();
    if (organizers.length > 0) data.organizers = organizers;
    return data;
  }

  async function submit() {
    setError(undefined);
    setIsSubmitting(true);
    try {
      const token = await getToken();
      if (!token) {
        setError('Session expirée. Reconnecte-toi.');
        return;
      }

      let eventId = createdEventId;
      if (eventId === null) {
        const input = buildEventInput();
        if (typeof input === 'string') {
          setError(input);
          return;
        }
        eventId = (await createEvent(input, token)).id;
        setCreatedEventId(eventId);
      }

      // Les médias se renvoient avec la sélection actuelle : l'utilisateur peut avoir retiré
      // l'image refusée par le back entre-temps.
      const currentMedia = logo || images.length > 0 ? { logo, images } : null;
      const work: ExtrasWork = remainingExtras
        ? { ...remainingExtras, media: remainingExtras.media ? currentMedia : null }
        : {
            tags: [
              ...selectedTagIds.map((id) => ({
                id,
                name: availableTags.find((t) => t.id === id)?.name ?? `#${id}`,
              })),
              ...newTags.map((tagName) => ({ id: null, name: tagName })),
            ],
            products,
            media: currentMedia,
          };
      const failed = await saveExtras(eventId, work, token);

      if (failed.tags.length === 0 && failed.products.length === 0 && !failed.media) {
        router.back();
        return;
      }
      setRemainingExtras(failed);

      const unsaved = [
        ...failed.tags.map((t) => `tag « ${t.name} »`),
        ...failed.products.map((p) => `produit « ${p.name} »`),
      ];
      const sentences = ["L'événement est créé."];
      if (unsaved.length > 0) sentences.push(`Non enregistré : ${unsaved.join(', ')}.`);
      if (failed.media) {
        sentences.push(`Logo et images non envoyés : ${failed.mediaError?.replace(/\.$/, '')}.`);
        sentences.push(
          'Modifie ta sélection si besoin, puis réessaie : seuls ces éléments seront renvoyés.',
        );
      } else {
        sentences.push('Réessaie pour renvoyer uniquement ces éléments.');
      }
      setError(sentences.join(' '));
    } catch (e) {
      setError(toErrorMessage(e, 'Erreur lors de la création.'));
    } finally {
      setIsSubmitting(false);
    }
  }

  // Saisies commencées mais pas encore ajoutées : l'écran met en avant le bouton d'ajout.
  const hasPendingOrganizer = freeOrganizerName.trim() !== '';
  const hasPendingTag = newTagName.trim() !== '';
  const hasPendingProduct = Object.values(productDraft).some((value) => value.trim() !== '');

  return {
    name,
    setName,
    date,
    setDate,
    endDate,
    setEndDate: setCustomEndDate,
    address,
    setAddress,
    latitude,
    longitude,
    description,
    setDescription,
    website,
    setWebsite,
    urlTicket,
    setUrlTicket,
    sponsors,
    setSponsors,
    organizers,
    organizerQuery,
    setOrganizerQuery,
    freeOrganizerName,
    setFreeOrganizerName,
    organizerResults,
    isSearching,
    searchOrganizers,
    addMemberOrganizer,
    addFreeOrganizer,
    removeOrganizer,
    availableTags,
    selectedTagIds,
    toggleTag,
    newTags,
    newTagName,
    setNewTagName,
    addNewTag,
    removeNewTag,
    logo,
    setLogo,
    images,
    pickLogo,
    pickImages,
    removeImage,
    products,
    productDraft,
    updateProductDraft,
    addProduct,
    removeProduct,
    hasPendingOrganizer,
    hasPendingTag,
    hasPendingProduct,
    isGeocoding,
    isSubmitting,
    error,
    geocodeAddress,
    submit,
  };
}
