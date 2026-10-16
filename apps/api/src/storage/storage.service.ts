import { Inject, Injectable, Logger } from '@nestjs/common';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/env';

/**
 * Object storage port (DECISIONS 005). Keys: `media/<tenantId>/<uuid>.<ext>` are public images,
 * `imports/<tenantId>/<uuid>.<ext>` are private spreadsheets.
 *
 * Driver "s3" speaks to any S3-compatible bucket (AWS S3, Cloudflare R2, MinIO) once the STORAGE_*
 * variables are real; otherwise the "local" driver writes under ./.storage so dev needs no keys.
 */
@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly s3?: S3Client;
  private readonly localRoot = path.resolve(process.cwd(), '.storage');

  constructor(@Inject(APP_CONFIG) private readonly config: AppConfig) {
    if (config.storageDriver === 's3') {
      this.s3 = new S3Client({
        endpoint: config.STORAGE_ENDPOINT,
        region: config.STORAGE_REGION,
        credentials: { accessKeyId: config.STORAGE_ACCESS_KEY_ID!, secretAccessKey: config.STORAGE_SECRET_ACCESS_KEY! },
        forcePathStyle: true,
      });
    } else {
      this.logger.warn('STORAGE_* not configured: using local disk storage (development only)');
    }
  }

  async put(key: string, body: Buffer, contentType: string): Promise<void> {
    if (this.s3) {
      await this.s3.send(
        new PutObjectCommand({ Bucket: this.config.STORAGE_BUCKET, Key: key, Body: body, ContentType: contentType, CacheControl: 'public, max-age=31536000, immutable' }),
      );
      return;
    }
    const file = this.localPath(key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, body);
  }

  async get(key: string): Promise<Buffer> {
    if (this.s3) {
      const out = await this.s3.send(new GetObjectCommand({ Bucket: this.config.STORAGE_BUCKET, Key: key }));
      return Buffer.from(await out.Body!.transformToByteArray());
    }
    return readFile(this.localPath(key));
  }

  async delete(key: string): Promise<void> {
    if (this.s3) {
      await this.s3.send(new DeleteObjectCommand({ Bucket: this.config.STORAGE_BUCKET, Key: key }));
      return;
    }
    await rm(this.localPath(key), { force: true });
  }

  /** Public URL for a `media/` key. */
  publicUrl(key: string): string {
    if (this.s3 && this.config.STORAGE_PUBLIC_URL) return `${this.config.STORAGE_PUBLIC_URL.replace(/\/$/, '')}/${key}`;
    return `${this.config.API_URL.replace(/\/$/, '')}/api/files/${key}`;
  }

  /** Resolves a key inside the local root and refuses anything that escapes it. */
  localPath(key: string): string {
    const file = path.resolve(this.localRoot, key);
    if (!file.startsWith(this.localRoot + path.sep)) throw new Error('Invalid storage key');
    return file;
  }
}
