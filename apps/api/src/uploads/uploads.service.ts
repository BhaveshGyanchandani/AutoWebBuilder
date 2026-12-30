import { randomUUID } from 'node:crypto';
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { Media } from '@website-platform/database';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/env';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { inspectImage } from './image-inspect';

export interface MediaDto {
  id: string;
  url: string;
  mimeType: string;
  size: number;
  altText: string | null;
  productId: string | null;
  sortOrder: number;
}

export const toMediaDto = (m: Media): MediaDto => ({
  id: m.id, url: m.url, mimeType: m.mimeType, size: m.size, altText: m.altText, productId: m.productId, sortOrder: m.sortOrder,
});

const MAX_IMAGES_PER_PRODUCT = 10;

@Injectable()
export class UploadsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  async uploadImage(
    tenantId: string,
    file: Express.Multer.File | undefined,
    opts: { productId?: string; altText?: string },
  ): Promise<MediaDto> {
    if (!file?.buffer?.length) throw new BadRequestException('Missing file (multipart field "file")');
    if (file.size > this.config.MAX_UPLOAD_BYTES) throw new BadRequestException('File too large');
    const img = inspectImage(file.buffer);

    const db = this.prisma.forTenant(tenantId);
    let sortOrder = 0;
    if (opts.productId) {
      if (!(await db.product.findUnique({ where: { id: opts.productId }, select: { id: true } }))) {
        throw new NotFoundException('Product not found');
      }
      const existing = await db.media.count({ where: { productId: opts.productId } });
      if (existing >= MAX_IMAGES_PER_PRODUCT) throw new BadRequestException(`A product can have at most ${MAX_IMAGES_PER_PRODUCT} images`);
      sortOrder = existing;
    }

    const storageKey = `media/${tenantId}/${randomUUID()}.${img.ext}`;
    await this.storage.put(storageKey, file.buffer, img.mimeType);
    try {
      const media = await db.media.create({
        data: {
          tenantId, // overwritten by the scoped client; present to satisfy the type
          productId: opts.productId ?? null,
          storageKey,
          url: this.storage.publicUrl(storageKey),
          mimeType: img.mimeType,
          size: file.buffer.length,
          altText: opts.altText?.slice(0, 300) ?? null,
          sortOrder,
          metadata: { width: img.width, height: img.height },
        },
      });
      return toMediaDto(media);
    } catch (e) {
      await this.storage.delete(storageKey).catch(() => undefined); // don't orphan the object
      throw e;
    }
  }

  async list(tenantId: string): Promise<MediaDto[]> {
    const rows = await this.prisma.forTenant(tenantId).media.findMany({ orderBy: { createdAt: 'desc' }, take: 120 });
    return rows.map(toMediaDto);
  }

  async remove(tenantId: string, id: string): Promise<void> {
    const db = this.prisma.forTenant(tenantId);
    const media = await db.media.findUnique({ where: { id } });
    if (!media) throw new NotFoundException('Media not found');
    await db.media.delete({ where: { id } });
    await this.storage.delete(media.storageKey).catch(() => undefined);
  }
}
