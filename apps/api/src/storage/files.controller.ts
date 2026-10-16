import { Controller, Get, NotFoundException, Param, Res } from '@nestjs/common';
import type { Response } from 'express';
import { SkipThrottle } from '@nestjs/throttler';
import { Public } from '../common/decorators/public.decorator';
import { StorageService } from './storage.service';

const TYPES: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' };
// Only public media; spreadsheets under imports/ are never served. Strict shape also blocks traversal.
const KEY = /^media\/[A-Za-z0-9]{1,40}\/[a-f0-9-]{36}\.(png|jpg|webp|gif)$/;

/** Dev-only public file route for the local storage driver. In production images come from the bucket's public URL. */
@Controller('files')
@SkipThrottle()
export class FilesController {
  constructor(private readonly storage: StorageService) {}

  @Public()
  @Get('media/:tenant/:file')
  async serve(@Param('tenant') tenant: string, @Param('file') file: string, @Res() res: Response): Promise<void> {
    const key = `media/${tenant}/${file}`;
    if (!KEY.test(key)) throw new NotFoundException();
    try {
      const body = await this.storage.get(key);
      res
        .type(TYPES[key.split('.').pop()!]!)
        .set({
          'X-Content-Type-Options': 'nosniff',
          'Cache-Control': 'public, max-age=31536000, immutable',
          'Cross-Origin-Resource-Policy': 'cross-origin', // helmet's default would block <img> from other origins
          'Content-Security-Policy': "default-src 'none'; sandbox",
        })
        .send(body);
    } catch {
      throw new NotFoundException();
    }
  }
}
