import { Directory, File, Paths } from 'expo-file-system';

import { API_BASE_URL } from '../config/api';
import { ProcessedOutfitImage } from '../lib/outfitImage';

type BackgroundRemovalResponse = {
  imageBase64: string;
  mimeType: string;
  dominantColors: string[];
};

type BackgroundRemovalErrorResponse = {
  error?: string;
};

function buildProcessedFileName() {
  return `processed-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.png`;
}

function base64ToBytes(base64: string) {
  const binary = globalThis.atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function ensureProcessedDirectory() {
  const directory = new Directory(Paths.cache, 'processed-outfits');
  directory.create({ idempotent: true, intermediates: true });
  return directory;
}

function saveBase64ImageToFile(base64: string) {
  const directory = ensureProcessedDirectory();
  const file = new File(directory, buildProcessedFileName());
  file.create({ overwrite: true, intermediates: true });
  file.write(base64ToBytes(base64));
  return file.uri;
}

export async function removeBackgroundWithPhotoroom(imageUri: string): Promise<ProcessedOutfitImage> {
  if (!API_BASE_URL) {
    throw new Error('Missing EXPO_PUBLIC_API_BASE_URL. Point it to your local Express server.');
  }

  const formData = new FormData();
  formData.append('image', {
    uri: imageUri,
    name: 'outfit-upload.jpg',
    type: 'image/jpeg',
  } as unknown as Blob);

  const response = await fetch(`${API_BASE_URL}/api/remove-background`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    try {
      const payload = JSON.parse(errorText) as BackgroundRemovalErrorResponse;
      throw new Error(payload.error || 'Background removal request failed.');
    } catch {
      throw new Error(errorText || 'Background removal request failed.');
    }
  }

  const payload = (await response.json()) as BackgroundRemovalResponse;
  const processedImageUri = saveBase64ImageToFile(payload.imageBase64);

  return {
    imageUri,
    processedImageUri,
    dominantColors: payload.dominantColors,
    imageProcessingMode: 'smart',
  };
}
