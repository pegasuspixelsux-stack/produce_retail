export interface CompressOptions {
  /** Output size limit in bytes. Default: 1 MB. */
  maxBytes?: number;
  /** Longest side of the output image in pixels. Default: 2048. */
  maxDimension?: number;
  /** First quality to try (0-1). Default: 0.85. Ignored for PNG. */
  initialQuality?: number;
  /** Never go below this quality before shrinking the dimensions instead. Default: 0.5. */
  minQuality?: number;
}

const ONE_MB = 1024 * 1024;

type OutputType = 'image/webp' | 'image/jpeg' | 'image/png';

const EXTENSIONS: Record<OutputType, string> = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };

function canvasToBlob(canvas: HTMLCanvasElement, type: OutputType, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

let webpSupport: Promise<boolean> | null = null;

/** Safari (every browser on iPhone) can show WebP but not encode it: toBlob quietly returns a PNG instead. */
function canEncodeWebP(): Promise<boolean> {
  if (!webpSupport) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    webpSupport = canvasToBlob(canvas, 'image/webp', 0.8).then((b) => b?.type === 'image/webp');
  }
  return webpSupport;
}

/** True if any pixel is (partly) transparent. Checked on a small copy, which is enough to spot a cut-out background. */
function hasTransparency(bitmap: ImageBitmap): boolean {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return true; // can't tell: keep PNG so a transparent background is never lost
  ctx.drawImage(bitmap, 0, 0, size, size);
  const data = ctx.getImageData(0, 0, size, size).data;
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return true;
  return false;
}

/**
 * WebP where the browser can encode it. Otherwise (Safari, every browser on iPhone) JPEG, unless the
 * image really has a transparent background (a cut-out logo), which only PNG keeps; JPEG would turn it black.
 * Opaque PNGs, such as ChatGPT graphics, go to JPEG so they stay sharp under the size limit.
 */
async function pickOutputType(file: File, bitmap: ImageBitmap): Promise<OutputType> {
  if (await canEncodeWebP()) return 'image/webp';
  const mayBeTransparent = /^image\/(png|gif|webp|svg)/.test(file.type);
  return mayBeTransparent && hasTransparency(bitmap) ? 'image/png' : 'image/jpeg';
}

async function loadBitmap(file: File): Promise<ImageBitmap> {
  // imageOrientation applies EXIF rotation so phone photos aren't sideways.
  return createImageBitmap(file, { imageOrientation: 'from-image' });
}

/**
 * Compresses an image in the browser (WebP, or JPEG/PNG on browsers that can't encode WebP, such as
 * Safari on iPhone) and keeps it under `maxBytes` (1 MB by default). It lowers the quality first,
 * then shrinks the dimensions, so large photos still end up under the limit. Run this before uploading to
 * Firebase Storage to save bandwidth.
 *
 * Browser only (uses Canvas); call it from client components / event handlers.
 */
export async function compressImage(
  file: File,
  options: CompressOptions = {}
): Promise<File> {
  const {
    maxBytes = ONE_MB,
    maxDimension = 2048,
    initialQuality = 0.85,
    minQuality = 0.5,
  } = options;

  if (typeof document === 'undefined') {
    throw new Error('La compresión de imágenes solo funciona en el navegador.');
  }
  if (!file.type.startsWith('image/')) {
    throw new Error(`"${file.name}" no es una imagen.`);
  }

  const bitmap = await loadBitmap(file);
  try {
    const type = await pickOutputType(file, bitmap);
    let scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));

    // Shrink up to 6 times; each pass tries qualities from high to low.
    for (let pass = 0; pass < 6; pass++) {
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Este navegador no tiene canvas disponible.');
      ctx.drawImage(bitmap, 0, 0, width, height);

      // PNG has no quality setting, so it only gets one try per size.
      const lowest = type === 'image/png' ? initialQuality : minQuality;
      for (let quality = initialQuality; quality >= lowest - 1e-6; quality -= 0.1) {
        const blob = await canvasToBlob(canvas, type, quality);
        if (!blob) throw new Error('No se pudo codificar la imagen.');
        if (blob.size <= maxBytes) {
          return toFile(blob, file.name, blob.type as OutputType);
        }
      }

      scale *= 0.8; // still too big at minimum quality: reduce dimensions and retry
    }

    throw new Error(
      `No se pudo comprimir "${file.name}" por debajo de ${(maxBytes / ONE_MB).toFixed(1)} MB.`
    );
  } finally {
    bitmap.close();
  }
}

/** Compresses several photos, preserving order. */
export function compressImages(files: File[], options?: CompressOptions): Promise<File[]> {
  return Promise.all(files.map((f) => compressImage(f, options)));
}

function toFile(blob: Blob, originalName: string, type: OutputType): File {
  const baseName = originalName.replace(/\.[^.]+$/, '') || 'photo';
  return new File([blob], `${baseName}.${EXTENSIONS[type] ?? 'jpg'}`, {
    type,
    lastModified: Date.now(),
  });
}
