import { randomUUID } from 'node:crypto';
import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, type ImportJob, type PrismaClient } from '@website-platform/database';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/env';
import { pickFreeSlug, slugify } from '../common/slug';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import {
  mappingSchema, suggestMapping, validateRows,
  type Mapping, type RowError, type ValidRow,
} from './import-rows';
import { detectKind, parseSpreadsheet } from './spreadsheet';

type Tx = Omit<PrismaClient, '$on' | '$connect' | '$disconnect' | '$transaction' | '$extends'>;
const STORED_ERROR_CAP = 1000;
const BATCH = 100;

export interface ImportJobDto {
  id: string;
  status: string;
  originalName: string | null;
  totalRows: number;
  successfulRows: number;
  failedRows: number;
  mapping: unknown;
  validatedAt: Date | null;
  completedAt: Date | null;
  createdAt: Date;
}

const toDto = (j: ImportJob): ImportJobDto => ({
  id: j.id, status: j.status, originalName: j.originalName, totalRows: j.totalRows,
  successfulRows: j.successfulRows, failedRows: j.failedRows, mapping: j.mapping,
  validatedAt: j.validatedAt, completedAt: j.completedAt, createdAt: j.createdAt,
});

/** Upload -> Column mapping -> Validation -> Preview -> Confirm -> Import -> Results (docs/ADMIN.md). */
@Injectable()
export class ImportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  /** Step 1: store the file, parse headers, suggest a column mapping, preview a few rows. */
  async upload(tenantId: string, file: Express.Multer.File | undefined) {
    if (!file?.buffer?.length) throw new BadRequestException('Missing file (multipart field "file")');
    const name = file.originalname.replace(/[^\w.\- ]+/g, '_').slice(0, 120);
    const sheet = await parseSpreadsheet(file.buffer, name, this.config.MAX_IMPORT_ROWS);
    if (sheet.rows.length === 0) throw new BadRequestException('The file has a header row but no data rows');

    const key = `imports/${tenantId}/${randomUUID()}.${sheet.kind}`;
    await this.storage.put(key, file.buffer, sheet.kind === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    const job = await this.prisma.forTenant(tenantId).importJob.create({
      data: { tenantId, fileUrl: key, originalName: name, totalRows: sheet.rows.length },
    });
    return {
      job: toDto(job),
      headers: sheet.headers,
      suggestedMapping: suggestMapping(sheet.headers),
      sample: sheet.rows.slice(0, 5).map((r) => r.map((c) => (typeof c === 'string' ? c : '[formula]'))),
    };
  }

  /** Step 2: apply a mapping, validate EVERY row, store the results, return a preview. Nothing is imported yet. */
  async validate(tenantId: string, id: string, rawMapping: unknown) {
    const job = await this.requireJob(tenantId, id);
    if (job.status !== 'PENDING') throw new ConflictException('This import has already been run');
    const mapping = this.parseMapping(rawMapping);
    const { headers, rows } = await this.load(job);
    for (const h of Object.values(mapping)) {
      if (!headers.includes(h)) throw new BadRequestException(`Column "${h}" is not in the file`);
    }
    const { valid, errors } = validateRows(headers, rows, mapping);
    const updated = await this.prisma.forTenant(tenantId).importJob.update({
      where: { id },
      data: {
        mapping: mapping as Prisma.InputJsonValue, validatedAt: new Date(),
        successfulRows: valid.length, failedRows: new Set(errors.map((e) => e.row)).size,
        errors: errors.slice(0, STORED_ERROR_CAP) as unknown as Prisma.InputJsonValue,
      },
    });
    return { job: toDto(updated), preview: valid.slice(0, 20), errors: errors.slice(0, 50), totalErrors: errors.length };
  }

  /** Step 3: import the valid rows, re-validated server-side from the stored file (never from client data). */
  async confirm(tenantId: string, id: string): Promise<ImportJobDto> {
    const db = this.prisma.forTenant(tenantId);
    const job = await this.requireJob(tenantId, id);
    if (!job.validatedAt || !job.mapping) throw new ConflictException('Validate the import before confirming');

    // Atomic PENDING -> PROCESSING claim: a double click or retry can't import twice.
    const claimed = await db.importJob.updateMany({ where: { id, status: 'PENDING' }, data: { status: 'PROCESSING' } });
    if (claimed.count !== 1) throw new ConflictException('This import has already been run');

    try {
      const { headers, rows } = await this.load(job);
      const { valid, errors } = validateRows(headers, rows, job.mapping as Mapping);
      const failures: RowError[] = [...errors];
      let imported = 0;

      const categoryIds = new Map<string, string>();
      const takenSlugs = new Set((await db.product.findMany({ select: { slug: true } })).map((p) => p.slug));

      for (let i = 0; i < valid.length; i += BATCH) {
        const chunk = valid.slice(i, i + BATCH);
        try {
          await db.$transaction(async (tx) => {
            for (const r of chunk) {
              const categoryId = r.category ? await this.categoryId(tenantId, tx, categoryIds, r.category) : undefined;
              await this.upsertProduct(tenantId, tx, r, categoryId, takenSlugs);
            }
          });
          imported += chunk.length;
        } catch (e) {
          // A failing chunk is rolled back as a unit; report its rows instead of aborting the whole import.
          for (const r of chunk) failures.push({ row: r.row, message: 'Could not be saved (database error)' });
          void e;
        }
      }

      const done = await db.importJob.update({
        where: { id },
        data: {
          status: 'COMPLETED', completedAt: new Date(), successfulRows: imported,
          failedRows: new Set(failures.map((f) => f.row)).size,
          errors: failures.slice(0, STORED_ERROR_CAP) as unknown as Prisma.InputJsonValue,
        },
      });
      return toDto(done);
    } catch (e) {
      await db.importJob.update({ where: { id }, data: { status: 'FAILED', completedAt: new Date() } });
      throw e;
    }
  }

  async get(tenantId: string, id: string): Promise<ImportJobDto> {
    return toDto(await this.requireJob(tenantId, id));
  }

  async errors(tenantId: string, id: string, page: number, pageSize: number) {
    const job = await this.requireJob(tenantId, id);
    const all = (Array.isArray(job.errors) ? job.errors : []) as unknown as RowError[];
    return { items: all.slice((page - 1) * pageSize, page * pageSize), total: all.length, page, pageSize };
  }

  // ---------- helpers ----------

  private parseMapping(raw: unknown): Mapping {
    const parsed = mappingSchema.safeParse(raw);
    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Validation failed',
        details: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      });
    }
    return parsed.data as Mapping;
  }

  private async requireJob(tenantId: string, id: string): Promise<ImportJob> {
    const job = await this.prisma.forTenant(tenantId).importJob.findUnique({ where: { id } });
    if (!job) throw new NotFoundException('Import not found');
    return job;
  }

  private async load(job: ImportJob) {
    const buf = await this.storage.get(job.fileUrl);
    detectKind(buf, job.fileUrl); // re-check: never parse stored bytes on trust
    return parseSpreadsheet(buf, job.fileUrl, this.config.MAX_IMPORT_ROWS);
  }

  private async categoryId(tenantId: string, tx: Tx, cache: Map<string, string>, name: string): Promise<string> {
    const key = name.toLowerCase();
    const cached = cache.get(key);
    if (cached) return cached;
    const slug = slugify(name);
    const existing = await tx.category.findFirst({ where: { tenantId, slug } });
    const id = existing?.id ?? (await tx.category.create({ data: { tenantId, name, slug } })).id;
    cache.set(key, id);
    return id;
  }

  private async upsertProduct(tenantId: string, tx: Tx, r: ValidRow, categoryId: string | undefined, takenSlugs: Set<string>) {
    const existing = await tx.product.findUnique({ where: { tenantId_sku: { tenantId, sku: r.sku } }, select: { id: true } });
    const fields = {
      name: r.name, price: r.price, discountPrice: r.discountPrice ?? null,
      ...(r.description !== undefined ? { description: r.description } : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(r.status ? { status: r.status } : {}),
    };
    if (existing) {
      await tx.product.update({ where: { id: existing.id }, data: fields });
      if (r.stock !== undefined || r.lowStockThreshold !== undefined) {
        await tx.inventory.updateMany({
          where: { productId: existing.id },
          data: { ...(r.stock !== undefined ? { quantity: r.stock } : {}), ...(r.lowStockThreshold !== undefined ? { lowStockThreshold: r.lowStockThreshold } : {}) },
        });
      }
      return;
    }
    const slug = pickFreeSlug(slugify(r.name), takenSlugs);
    takenSlugs.add(slug);
    const product = await tx.product.create({ data: { tenantId, sku: r.sku, slug, status: r.status ?? 'DRAFT', ...fields } });
    await tx.inventory.create({
      data: { tenantId, productId: product.id, quantity: r.stock ?? 0, lowStockThreshold: r.lowStockThreshold ?? 5 },
    });
  }
}
