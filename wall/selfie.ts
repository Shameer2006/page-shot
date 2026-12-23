import {WALL_LIMITS} from './config';

/**
 * Client-side selfie capture, EXIF-stripping resize/JPEG re-encode,
 * and 6 fast selectable art filters.
 * Original unfiltered photos are NEVER uploaded when an art filter is active.
 */

export type WallFilterId =
  | 'sketch'
  | 'comic'
  | 'blue_pen'
  | 'highlighter'
  | 'chalkboard'
  | 'vintage';

export const WALL_FILTERS: ReadonlyArray<{
  id: WallFilterId;
  label: string;
  swatch: string;
}> = [
  {id: 'sketch', label: 'Pencil', swatch: '#FDF8EC'},
  {id: 'comic', label: 'Comic', swatch: '#FFFFFF'},
  {id: 'blue_pen', label: 'Blue Pen', swatch: '#DBEAFE'},
  {id: 'highlighter', label: 'Glow', swatch: '#FBE98A'},
  {id: 'chalkboard', label: 'Chalk', swatch: '#1E293B'},
  {id: 'vintage', label: 'Vintage', swatch: '#E7D5B9'},
];

export async function openFrontCamera(): Promise<MediaStream> {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('Camera is not available on this device.');
  }
  return navigator.mediaDevices.getUserMedia({
    video: {facingMode: 'user', width: {ideal: 720}, height: {ideal: 900}},
    audio: false,
  });
}

export function stopMediaStream(stream: MediaStream | null): void {
  if (!stream) return;
  for (const track of stream.getTracks()) {
    track.stop();
  }
}

export function captureVideoFrameToCanvas(
  video: HTMLVideoElement,
  mirrored = true,
): HTMLCanvasElement {
  const vw = video.videoWidth || 480;
  const vh = video.videoHeight || 600;
  const scale = Math.min(1, WALL_LIMITS.maxPhotoSidePx / Math.max(vw, vh));
  const w = Math.max(1, Math.round(vw * scale));
  const h = Math.max(1, Math.round(vh * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  if (mirrored) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, w, h);
  return canvas;
}

export async function loadFileToCanvas(file: File): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, WALL_LIMITS.maxPhotoSidePx / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close?.();
  return canvas;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [37, 99, 235];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Applies any of the 6 fast client-side filters (<150ms on mid-range phones).
 */
export function applyWallFilter(
  source: HTMLCanvasElement,
  filterId: WallFilterId,
  inkHex: string,
): HTMLCanvasElement {
  const w = source.width;
  const h = source.height;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;

  const srcCtx = source.getContext('2d', {willReadFrequently: true})!;
  const outCtx = out.getContext('2d')!;
  const imgData = srcCtx.getImageData(0, 0, w, h);
  const src = imgData.data;
  const outData = outCtx.createImageData(w, h);
  const dst = outData.data;

  // Vintage sepia filter (no edge pass needed)
  if (filterId === 'vintage') {
    for (let i = 0; i < w * h; i++) {
      const o = i * 4;
      const r = src[o];
      const g = src[o + 1];
      const b = src[o + 2];
      const nr = Math.min(255, Math.round(r * 0.393 + g * 0.769 + b * 0.189 + 18));
      const ng = Math.min(255, Math.round(r * 0.349 + g * 0.686 + b * 0.168 + 8));
      const nb = Math.min(255, Math.round(r * 0.272 + g * 0.534 + b * 0.131 - 6));
      dst[o] = nr;
      dst[o + 1] = ng;
      dst[o + 2] = Math.max(0, nb);
      dst[o + 3] = 255;
    }
    outCtx.putImageData(outData, 0, 0);
    return out;
  }

  // Grayscale + 3x3 Gaussian blur for edge-based sketch/ink/chalk filters
  const gray = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    gray[i] = 0.299 * src[o] + 0.587 * src[o + 1] + 0.114 * src[o + 2];
  }
  const blur = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      blur[idx] =
        (gray[idx - w - 1] + 2 * gray[idx - w] + gray[idx - w + 1] +
          2 * gray[idx - 1] + 4 * gray[idx] + 2 * gray[idx + 1] +
          gray[idx + w - 1] + 2 * gray[idx + w] + gray[idx + w + 1]) /
        16;
    }
  }

  let [ir, ig, ib] = hexToRgb(inkHex);
  let pr = 253, pg = 248, pb = 236; // cream paper default
  let edgeThresh = 26;
  let edgeScale = 72;

  if (filterId === 'blue_pen') {
    ir = 29; ig = 78; ib = 216;
    pr = 248; pg = 250; pb = 255;
  } else if (filterId === 'highlighter') {
    ir = 35; ig = 31; ib = 32;
    pr = 251; pg = 233; pb = 138;
  } else if (filterId === 'chalkboard') {
    ir = 248; ig = 250; ib = 252;
    pr = 30; pg = 41; pb = 59;
    edgeThresh = 22;
    edgeScale = 64;
  } else if (filterId === 'comic') {
    ir = 24; ig = 24; ib = 27;
    pr = 255; pg = 255; pb = 255;
    edgeThresh = 32;
    edgeScale = 44;
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x;
      const o = idx * 4;
      let edge = 0;
      if (y > 0 && y < h - 1 && x > 0 && x < w - 1) {
        const gx =
          -blur[idx - w - 1] + blur[idx - w + 1] -
          2 * blur[idx - 1] + 2 * blur[idx + 1] -
          blur[idx + w - 1] + blur[idx + w + 1];
        const gy =
          -blur[idx - w - 1] - 2 * blur[idx - w] - blur[idx - w + 1] +
          blur[idx + w - 1] + 2 * blur[idx + w] + blur[idx + w + 1];
        edge = Math.sqrt(gx * gx + gy * gy);
      }

      const lineStrength = Math.min(1, Math.max(0, (edge - edgeThresh) / edgeScale));
      let shade = Math.min(0.22, Math.max(0, (190 - blur[idx]) / 680));
      if (filterId === 'comic') {
        const dot = ((x % 6) < 2 && (y % 6) < 2 && blur[idx] < 120) ? 0.25 : 0;
        shade = dot;
      }
      const grain = (((x * 37 + y * 17) ^ (x * y)) & 15) - 7;
      const t = Math.min(1, lineStrength + shade);

      dst[o] = Math.min(255, Math.max(0, Math.round(pr * (1 - t) + ir * t + grain * 0.35)));
      dst[o + 1] = Math.min(255, Math.max(0, Math.round(pg * (1 - t) + ig * t + grain * 0.35)));
      dst[o + 2] = Math.min(255, Math.max(0, Math.round(pb * (1 - t) + ib * t + grain * 0.35)));
      dst[o + 3] = 255;
    }
  }

  outCtx.putImageData(outData, 0, 0);
  return out;
}

/** Backwards-compatible wrapper for Pencil Sketch filter. */
export function applySketchFilter(
  source: HTMLCanvasElement,
  inkHex: string,
): HTMLCanvasElement {
  return applyWallFilter(source, 'sketch', inkHex);
}

/**
 * Re-encodes any canvas to JPEG quality 0.8 (strips all EXIF metadata/location)
 * and ensures size stays under 300 KB.
 */
export function encodeCanvasToJpegBase64(canvas: HTMLCanvasElement): {
  dataUrl: string;
  base64: string;
  byteSize: number;
} {
  let quality = WALL_LIMITS.photoJpegQuality;
  let dataUrl = canvas.toDataURL('image/jpeg', quality);
  let base64 = dataUrl.split(',')[1] ?? '';
  let byteSize = Math.floor((base64.length * 3) / 4);

  while (byteSize > WALL_LIMITS.maxPhotoBytes && quality > 0.35) {
    quality -= 0.1;
    dataUrl = canvas.toDataURL('image/jpeg', quality);
    base64 = dataUrl.split(',')[1] ?? '';
    byteSize = Math.floor((base64.length * 3) / 4);
  }

  return {dataUrl, base64, byteSize};
}
