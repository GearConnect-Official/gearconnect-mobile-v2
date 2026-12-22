/// <reference types="jest" />
import type { SelectedMedia } from '@/types/post.types';
import { toFormFile } from './uploadUtils';

const MB = 1024 * 1024;

/** Poids de chaque fichier, par adresse. */
const mockSizes: Record<string, number> = {};
jest.mock('expo-file-system', () => ({
  File: jest.fn((uri: string) => ({ uri, size: mockSizes[uri] ?? 0 })),
}));

const mockManipulate = jest.fn();
jest.mock('expo-image-manipulator', () => ({
  ImageManipulator: { manipulate: (...args: unknown[]) => mockManipulate(...args) },
  SaveFormat: { JPEG: 'jpeg' },
}));

const image = {
  saveAsync: jest.fn(),
  release: jest.fn(),
};
const context = {
  renderAsync: jest.fn(),
  release: jest.fn(),
};

const photo: SelectedMedia = {
  uri: 'file:///photo.jpg',
  type: 'IMAGE',
  width: 4000,
  height: 3000,
};

/** Adresse du fichier qui sera envoyé. */
async function sentUri(media: SelectedMedia): Promise<string> {
  const file = (await toFormFile(media)) as unknown as { uri: string };
  return file.uri;
}

beforeEach(() => {
  jest.clearAllMocks();
  mockSizes[photo.uri] = 2 * MB;
  image.saveAsync.mockResolvedValue({ uri: 'file:///reduite.jpg' });
  context.renderAsync.mockResolvedValue(image);
  mockManipulate.mockReturnValue(context);
});

test('envoie une photo normale telle quelle', async () => {
  expect(await sentUri(photo)).toBe('file:///photo.jpg');
  expect(mockManipulate).not.toHaveBeenCalled();
});

test('réduit une photo trop lourde en JPEG de 2048 px, puis libère la mémoire', async () => {
  mockSizes[photo.uri] = 15 * MB;

  expect(await sentUri(photo)).toBe('file:///reduite.jpg');
  expect(mockManipulate).toHaveBeenCalledWith('file:///photo.jpg', {
    maxWidth: 2048,
    maxHeight: 2048,
  });
  expect(image.saveAsync).toHaveBeenCalledWith({ compress: 0.8, format: 'jpeg' });
  expect(context.release).toHaveBeenCalled();
  expect(image.release).toHaveBeenCalled();
});

test('réduit une photo de plus de 25 mégapixels, même légère', async () => {
  expect(await sentUri({ ...photo, width: 8160, height: 6120 })).toBe('file:///reduite.jpg');
});

test('ne touche pas aux vidéos', async () => {
  const video: SelectedMedia = { uri: 'file:///video.mp4', type: 'VIDEO' };
  mockSizes[video.uri] = 60 * MB;

  expect(await sentUri(video)).toBe('file:///video.mp4');
  expect(mockManipulate).not.toHaveBeenCalled();
});
