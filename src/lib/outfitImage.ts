import { Image } from 'react-native';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { decode } from 'jpeg-js';

import { CropSelection, ImageProcessingMode, ManualFocus } from '../types/outfit';

type ImageSize = {
  width: number;
  height: number;
};

export type ProcessedOutfitImage = {
  imageUri: string;
  processedImageUri: string;
  dominantColors: string[];
  imageProcessingMode: ImageProcessingMode;
  manualFocus?: ManualFocus;
};

export const FULL_CROP_SELECTION: CropSelection = {
  left: 0,
  top: 0,
  right: 1,
  bottom: 1,
};

function getImageSize(uri: string) {
  return new Promise<ImageSize>((resolve, reject) => {
    Image.getSize(
      uri,
      (width, height) => resolve({ width, height }),
      reject
    );
  });
}

function base64ToBytes(base64: string) {
  const binary = globalThis.atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function decodeJpeg(base64: string) {
  return decode(base64ToBytes(base64), {
    useTArray: true,
    formatAsRGBA: true,
  });
}

async function decodeResized(uri: string, width: number) {
  const result = await manipulateAsync(
    uri,
    [{ resize: { width } }],
    {
      compress: 0.8,
      format: SaveFormat.JPEG,
      base64: true,
    }
  );

  if (!result.base64) {
    throw new Error('Missing base64 image data');
  }

  return decodeJpeg(result.base64);
}

function getPixel(data: Uint8Array, width: number, x: number, y: number): [number, number, number] {
  const index = (y * width + x) * 4;
  return [data[index], data[index + 1], data[index + 2]];
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function normalizedHex([red, green, blue]: [number, number, number]) {
  return `#${[red, green, blue]
    .map((channel) => channel.toString(16).padStart(2, '0'))
    .join('')}`.toUpperCase();
}

async function extractPalette(uri: string, shape: 'full' | 'circle' = 'full') {
  const decoded = await decodeResized(uri, 48);
  const counts = new Map<string, number>();
  const centerX = decoded.width / 2;
  const centerY = decoded.height / 2;
  const radius = Math.min(decoded.width, decoded.height) * 0.42;

  for (let y = 0; y < decoded.height; y += 1) {
    for (let x = 0; x < decoded.width; x += 1) {
      if (shape === 'circle') {
        const dx = x - centerX;
        const dy = y - centerY;
        if (Math.sqrt(dx * dx + dy * dy) > radius) {
          continue;
        }
      }

      const [red, green, blue] = getPixel(decoded.data, decoded.width, x, y);
      const average = (red + green + blue) / 3;
      if (average < 18 || average > 240) {
        continue;
      }

      const quantized: [number, number, number] = [
        Math.round(red / 32) * 32,
        Math.round(green / 32) * 32,
        Math.round(blue / 32) * 32,
      ];
      const hex = normalizedHex(quantized);
      counts.set(hex, (counts.get(hex) ?? 0) + 1);
    }
  }

  const palette = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([color]) => color)
    .filter((color, index, colors) => colors.indexOf(color) === index)
    .slice(0, 4);

  return palette.length > 0 ? palette : ['#D6D3D1', '#A8A29E', '#6B7280', '#E7E5E4'];
}


export async function createManualProcessedImage(uri: string, focus: ManualFocus): Promise<ProcessedOutfitImage> {
  const size = await getImageSize(uri);
  const imageAspectRatio = size.width / size.height;

  let cropWidth = size.width / focus.zoom;
  let cropHeight = cropWidth / imageAspectRatio;

  if (cropHeight > size.height / focus.zoom) {
    cropHeight = size.height / focus.zoom;
    cropWidth = cropHeight * imageAspectRatio;
  }

  const availableX = Math.max(0, (size.width - cropWidth) / 2);
  const availableY = Math.max(0, (size.height - cropHeight) / 2);
  const originX = clamp(
    Math.round((size.width - cropWidth) / 2 + availableX * focus.offsetX),
    0,
    Math.round(size.width - cropWidth)
  );
  const originY = clamp(
    Math.round((size.height - cropHeight) / 2 + availableY * focus.offsetY),
    0,
    Math.round(size.height - cropHeight)
  );

  const processed = await manipulateAsync(
    uri,
    [
      {
        crop: {
          originX,
          originY,
          width: Math.round(cropWidth),
          height: Math.round(cropHeight),
        },
      },
    ],
    {
      compress: 0.9,
      format: SaveFormat.PNG,
    }
  );

  return {
    imageUri: uri,
    processedImageUri: processed.uri,
    dominantColors: await extractPalette(processed.uri, 'full'),
    imageProcessingMode: 'manual',
    manualFocus: focus,
  };
}

export async function createCroppedProcessedImage(
  uri: string,
  selection: CropSelection
): Promise<ProcessedOutfitImage> {
  const size = await getImageSize(uri);
  const left = clamp(selection.left, 0, 0.95);
  const top = clamp(selection.top, 0, 0.95);
  const right = clamp(selection.right, left + 0.05, 1);
  const bottom = clamp(selection.bottom, top + 0.05, 1);

  const originX = Math.round(size.width * left);
  const originY = Math.round(size.height * top);
  const cropWidth = Math.max(1, Math.round(size.width * (right - left)));
  const cropHeight = Math.max(1, Math.round(size.height * (bottom - top)));

  const processed = await manipulateAsync(
    uri,
    [
      {
        crop: {
          originX,
          originY,
          width: cropWidth,
          height: cropHeight,
        },
      },
    ],
    {
      compress: 0.9,
      format: SaveFormat.PNG,
    }
  );

  return {
    imageUri: uri,
    processedImageUri: processed.uri,
    dominantColors: await extractPalette(processed.uri, 'full'),
    imageProcessingMode: 'manual',
  };
}

export async function createProcessedImageFromUri(
  uri: string,
  originalImageUri?: string
): Promise<ProcessedOutfitImage> {
  const processed = await manipulateAsync(
    uri,
    [],
    {
      compress: 0.9,
      format: SaveFormat.PNG,
    }
  );

  return {
    imageUri: originalImageUri ?? uri,
    processedImageUri: processed.uri,
    dominantColors: await extractPalette(processed.uri, 'full'),
    imageProcessingMode: 'manual',
  };
}
