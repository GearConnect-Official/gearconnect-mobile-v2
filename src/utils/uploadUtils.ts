import { File } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import type { SelectedMedia } from '@/types/post.types';

/** Au-delà, l'image est réduite : l'API refuse plus de 5 Mo pour une photo de profil, Cloudinary plus de 10 Mo. */
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
/** Limite de Cloudinary pour une image, en pixels. */
const MAX_IMAGE_PIXELS = 25_000_000;
/** Plus grand côté d'une image réduite, en pixels. */
const REDUCED_SIDE = 2048;

/** Crée une copie JPEG réduite de l'image et renvoie son adresse. */
async function reduceImage(uri: string): Promise<string> {
  const context = ImageManipulator.manipulate(uri, {
    maxWidth: REDUCED_SIDE,
    maxHeight: REDUCED_SIDE,
  });
  const image = await context.renderAsync();
  const reduced = await image.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
  // Mémoire libérée tout de suite : un post peut contenir 10 photos.
  context.release();
  image.release();
  return reduced.uri;
}

/**
 * Fichier à mettre dans un `FormData`. Une image trop lourde ou trop grande est réduite ;
 * les vidéos ne changent pas.
 *
 * Depuis Expo SDK 58, le `fetch` global est `expo/fetch`, qui refuse les objets
 * RN `{ uri, name, type }` dans un FormData. On passe donc un `File`
 * d'expo-file-system (il expose `name`, `type` et `bytes()`).
 */
export async function toFormFile(media: SelectedMedia): Promise<Blob> {
  const file = new File(media.uri);
  const pixels = (media.width ?? 0) * (media.height ?? 0);
  const tooBig = file.size > MAX_IMAGE_BYTES || pixels > MAX_IMAGE_PIXELS;
  if (media.type !== 'IMAGE' || !tooBig) return file as unknown as Blob;
  return new File(await reduceImage(media.uri)) as unknown as Blob;
}
