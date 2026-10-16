import { BadRequestException } from '@nestjs/common';
import { imageSize } from 'image-size';

const ALLOWED = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' } as const;
const MAX_DIMENSION = 8000;

export interface InspectedImage {
  ext: keyof typeof ALLOWED;
  mimeType: string;
  width: number;
  height: number;
}

/**
 * Trusts the bytes, not the filename or the client's Content-Type (docs/SECURITY.md): the format
 * is sniffed from the content and the dimensions are checked. SVG is deliberately not allowed
 * (it can carry script).
 */
export function inspectImage(buf: Buffer): InspectedImage {
  let info: ReturnType<typeof imageSize>;
  try {
    info = imageSize(buf);
  } catch {
    throw new BadRequestException('File is not a valid image');
  }
  const ext = info.type === 'jpeg' ? 'jpg' : info.type;
  if (!ext || !(ext in ALLOWED)) throw new BadRequestException('Only PNG, JPEG, WebP and GIF images are allowed');
  const { width, height } = info;
  if (!width || !height || width > MAX_DIMENSION || height > MAX_DIMENSION) {
    throw new BadRequestException(`Image dimensions must be between 1 and ${MAX_DIMENSION}px`);
  }
  const key = ext as keyof typeof ALLOWED;
  return { ext: key, mimeType: ALLOWED[key], width, height };
}
