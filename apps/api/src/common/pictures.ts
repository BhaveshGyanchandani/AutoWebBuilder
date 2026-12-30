/**
 * Every picture on a site must be one uploaded here, because that is the only way its size can be
 * held to MAX_IMAGE_BYTES: a link to somewhere else could point at a file of any size.
 */
import { BadRequestException, Injectable, type CallHandler, type ExecutionContext, type NestInterceptor } from '@nestjs/common';
import type { Request } from 'express';
import { StorageService } from '../storage/storage.service';

export const OUTSIDE_PICTURE = 'Pictures must be uploaded here (5 MB or smaller). Links to pictures on other websites are not accepted.';

/** The fields that hold a picture's address, in saved content and in a site being published. */
const PICTURE_KEYS = new Set(['image', 'logo', 'url']);

/** True when any picture field anywhere in `value` points at another website. `own` is where uploads live. */
export function hasOutsidePicture(value: unknown, own: string, depth = 0): boolean {
  if (!value || typeof value !== 'object' || depth > 20) return false;
  return Object.entries(value).some(([key, v]) =>
    typeof v === 'string'
      ? PICTURE_KEYS.has(key) && /^\s*(https?:)?\/\//i.test(v) && !v.startsWith(own)
      : hasOutsidePicture(v, own, depth + 1),
  );
}

/** Refuses a save that would put an outside picture on a site, whichever screen or call it comes from. */
@Injectable()
export class OwnPicturesInterceptor implements NestInterceptor {
  constructor(private readonly storage: StorageService) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const req = context.switchToHttp().getRequest<Request>();
    if (['POST', 'PUT', 'PATCH'].includes(req.method) && hasOutsidePicture(req.body, this.storage.publicUrl('media/'))) {
      throw new BadRequestException(OUTSIDE_PICTURE);
    }
    return next.handle();
  }
}
