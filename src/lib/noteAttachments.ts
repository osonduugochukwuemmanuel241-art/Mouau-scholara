import { NoteAttachmentKind } from '../types/academic';

export const NOTE_ATTACHMENT_CHUNK_SIZE = 700_000; // base64 chars (~512 KB raw per chunk, under 1 MiB doc limit)
export const NOTE_ATTACHMENT_MAX_CHUNKS = 20; // up to 14M base64 chars (~10 MB raw PDF)
export const NOTE_ATTACHMENT_MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB PDF limit
export const NOTE_ATTACHMENT_MAX_IMAGE_INPUT_BYTES = 12_000_000; // 12 MB raw phone photo before compression
export const NOTE_ATTACHMENT_MAX_IMAGE_STORED_BYTES = 1_800_000; // 1.8 MB after optimization

export const ALLOWED_NOTE_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export const ALLOWED_NOTE_ATTACHMENT_MIMES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

export interface PreparedNoteAttachment {
  kind: Exclude<NoteAttachmentKind, 'none'>;
  name: string;
  mimeType: string;
  size: number;
  chunks: string[];
  previewUrl: string;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function sanitizeAttachmentFilename(raw: string, fallback = 'class-note'): string {
  const cleaned = raw
    .trim()
    .replace(/[/\\:*?"<>|]+/g, '_')
    .replace(/\s+/g, ' ')
    .slice(0, 140);
  return cleaned || fallback;
}

async function readMagicBytes(blob: Blob, count = 12): Promise<Uint8Array> {
  const buffer = await blob.slice(0, count).arrayBuffer();
  return new Uint8Array(buffer);
}

function isPdfMagic(bytes: Uint8Array): boolean {
  // "%PDF-"
  return (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

function isJpegMagic(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

function isPngMagic(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  );
}

function isWebpMagic(bytes: Uint8Array): boolean {
  // "RIFF" .... "WEBP"
  return (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  );
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      if (commaIdx === -1) {
        reject(new Error('Failed to encode file.'));
        return;
      }
      resolve(result.slice(commaIdx + 1));
    };
    reader.onerror = () => reject(new Error('Could not read the selected file.'));
    reader.readAsDataURL(blob);
  });
}

export function splitBase64IntoChunks(base64: string): string[] {
  const chunks: string[] = [];
  for (let i = 0; i < base64.length; i += NOTE_ATTACHMENT_CHUNK_SIZE) {
    chunks.push(base64.slice(i, i + NOTE_ATTACHMENT_CHUNK_SIZE));
  }
  return chunks;
}

export function reassembleChunksToBlob(chunks: string[], mimeType: string): Blob {
  if (!ALLOWED_NOTE_ATTACHMENT_MIMES.has(mimeType)) {
    throw new Error('Unsupported file type.');
  }
  const fullBase64 = chunks.join('');
  const binaryStr = atob(fullBase64);
  const len = binaryStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

function loadImageElement(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode the selected image.'));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

async function optimizeImageBlob(file: File): Promise<{ blob: Blob; mimeType: string; ext: string }> {
  const img = await loadImageElement(file);
  const maxDimension = 1600;
  let targetW = img.naturalWidth || img.width;
  let targetH = img.naturalHeight || img.height;

  if (targetW <= 0 || targetH <= 0) {
    throw new Error('Invalid image dimensions.');
  }

  if (targetW > maxDimension || targetH > maxDimension) {
    const scale = maxDimension / Math.max(targetW, targetH);
    targetW = Math.max(1, Math.round(targetW * scale));
    targetH = Math.max(1, Math.round(targetH * scale));
  }

  // Keep original file if it's already small enough and safe MIME
  if (
    file.size <= 350_000 &&
    targetW === (img.naturalWidth || img.width) &&
    ALLOWED_NOTE_IMAGE_MIMES.has(file.type)
  ) {
    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    return { blob: file, mimeType: file.type, ext };
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Unable to process image in this browser.');
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  // Try WebP first for crisp text & small size, then JPEG fallback
  const qualities = [0.82, 0.72, 0.6];
  for (const q of qualities) {
    const webpBlob = await canvasToBlob(canvas, 'image/webp', q);
    if (webpBlob && webpBlob.type === 'image/webp' && webpBlob.size <= NOTE_ATTACHMENT_MAX_IMAGE_STORED_BYTES) {
      return { blob: webpBlob, mimeType: 'image/webp', ext: 'webp' };
    }
    const jpgBlob = await canvasToBlob(canvas, 'image/jpeg', q);
    if (jpgBlob && jpgBlob.size <= NOTE_ATTACHMENT_MAX_IMAGE_STORED_BYTES) {
      return { blob: jpgBlob, mimeType: 'image/jpeg', ext: 'jpg' };
    }
  }

  const finalJpg = await canvasToBlob(canvas, 'image/jpeg', 0.5);
  if (!finalJpg || finalJpg.size > NOTE_ATTACHMENT_MAX_IMAGE_STORED_BYTES) {
    throw new Error('This picture is too large even after compression. Try cropping it or choosing a smaller photo.');
  }
  return { blob: finalJpg, mimeType: 'image/jpeg', ext: 'jpg' };
}

export async function preparePdfNoteAttachment(file: File): Promise<PreparedNoteAttachment> {
  if (file.size === 0) {
    throw new Error('The selected PDF file is empty.');
  }
  if (file.size > NOTE_ATTACHMENT_MAX_PDF_BYTES) {
    throw new Error(
      `PDF file must be 10 MB or smaller (selected file is ${formatFileSize(file.size)}). For larger textbooks, paste a shareable HTTPS link below.`
    );
  }
  const magic = await readMagicBytes(file, 8);
  if (!isPdfMagic(magic)) {
    throw new Error('This file is not a valid PDF document. Please upload a real .pdf file.');
  }

  const base64 = await blobToBase64(file);
  const chunks = splitBase64IntoChunks(base64);
  if (chunks.length === 0 || chunks.length > NOTE_ATTACHMENT_MAX_CHUNKS) {
    throw new Error('PDF exceeds the upload size limit (10 MB). Use an HTTPS link for larger files.');
  }

  const safeName = sanitizeAttachmentFilename(
    file.name.toLowerCase().endsWith('.pdf') ? file.name : `${file.name}.pdf`,
    'class-note.pdf'
  );
  const previewUrl = URL.createObjectURL(file.slice(0, file.size, 'application/pdf'));

  return {
    kind: 'pdf',
    name: safeName,
    mimeType: 'application/pdf',
    size: file.size,
    chunks,
    previewUrl,
  };
}

export async function prepareImageNoteAttachment(file: File): Promise<PreparedNoteAttachment> {
  if (file.size === 0) {
    throw new Error('The selected image file is empty.');
  }
  if (file.size > NOTE_ATTACHMENT_MAX_IMAGE_INPUT_BYTES) {
    throw new Error('Selected picture is too large (max 12 MB before optimization).');
  }
  const magic = await readMagicBytes(file, 12);
  const isRecognized = isJpegMagic(magic) || isPngMagic(magic) || isWebpMagic(magic);
  if (!isRecognized) {
    throw new Error('Please choose a valid JPG, PNG, or WebP picture.');
  }

  const { blob, mimeType, ext } = await optimizeImageBlob(file);
  const base64 = await blobToBase64(blob);
  const chunks = splitBase64IntoChunks(base64);
  if (chunks.length === 0 || chunks.length > NOTE_ATTACHMENT_MAX_CHUNKS) {
    throw new Error('Compressed picture is still too large to store. Please try a smaller photo.');
  }

  const baseName = file.name.replace(/\.(jpe?g|png|webp|gif|heic|heif)$/i, '').trim() || 'class-note-photo';
  const safeName = sanitizeAttachmentFilename(`${baseName}.${ext}`, `class-note-photo.${ext}`);
  const previewUrl = URL.createObjectURL(blob);

  return {
    kind: 'image',
    name: safeName,
    mimeType,
    size: blob.size,
    chunks,
    previewUrl,
  };
}
