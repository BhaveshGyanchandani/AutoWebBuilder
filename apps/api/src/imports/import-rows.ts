import { z } from 'zod';
import { moneySchema, skuSchema } from '@website-platform/validation';
import type { Cell } from './spreadsheet';

export const IMPORT_FIELDS = [
  'name', 'sku', 'price', 'discountPrice', 'description', 'category', 'stock', 'lowStockThreshold', 'status',
] as const;
export type ImportField = (typeof IMPORT_FIELDS)[number];
export const REQUIRED_FIELDS: ImportField[] = ['name', 'sku', 'price'];

export type Mapping = Partial<Record<ImportField, string>>;

const SYNONYMS: Record<ImportField, string[]> = {
  name: ['name', 'productname', 'title', 'product'],
  sku: ['sku', 'code', 'itemcode', 'productcode'],
  price: ['price', 'unitprice', 'mrp', 'regularprice'],
  discountPrice: ['discountprice', 'saleprice', 'discountedprice', 'offerprice'],
  description: ['description', 'desc', 'details'],
  category: ['category', 'categoryname', 'type'],
  stock: ['stock', 'quantity', 'qty', 'inventory', 'stockquantity'],
  lowStockThreshold: ['lowstockthreshold', 'lowstock', 'reorderlevel'],
  status: ['status', 'state'],
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export function suggestMapping(headers: string[]): Mapping {
  const out: Mapping = {};
  for (const field of IMPORT_FIELDS) {
    const hit = headers.find((h) => SYNONYMS[field].includes(norm(h)));
    if (hit) out[field] = hit;
  }
  return out;
}

export const mappingSchema = z
  .object(Object.fromEntries(IMPORT_FIELDS.map((f) => [f, z.string().min(1).max(200).optional()])) as Record<ImportField, z.ZodOptional<z.ZodString>>)
  .strict()
  .refine((m) => REQUIRED_FIELDS.every((f) => m[f]), { message: 'Map the name, sku and price columns' })
  .refine((m) => new Set(Object.values(m).filter(Boolean)).size === Object.values(m).filter(Boolean).length, {
    message: 'A column can only be mapped to one field',
  });

/** Spreadsheet formula injection (CWE-1236): text that Excel/Sheets would execute if re-exported. */
export const looksLikeFormula = (s: string) => /^[=@\t\r]|^[+-](?!\d)/.test(s);

const optionalText = (max: number) =>
  z.string().max(max).transform((s) => (s === '' ? undefined : s)).optional();
const optionalInt = (max: number) =>
  z.string().regex(/^\d{1,9}$/, 'Must be a whole number').transform(Number).refine((n) => n <= max, 'Too large').optional().or(z.literal('').transform(() => undefined));

const rowSchema = z.object({
  name: z.string().min(1, 'Required').max(200),
  sku: skuSchema,
  price: moneySchema,
  discountPrice: z.union([moneySchema, z.literal('').transform(() => undefined)]).optional(),
  description: optionalText(5000),
  category: optionalText(80),
  stock: optionalInt(10_000_000),
  lowStockThreshold: optionalInt(1_000_000),
  status: z
    .string()
    .transform((s) => s.toUpperCase())
    .pipe(z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']).or(z.literal('').transform(() => undefined)))
    .optional(),
});

export interface ValidRow {
  row: number;
  name: string;
  sku: string;
  price: string;
  discountPrice?: string;
  description?: string;
  category?: string;
  stock?: number;
  lowStockThreshold?: number;
  status?: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
}

export interface RowError {
  row: number;
  field?: string;
  message: string;
}

export function validateRows(
  headers: string[],
  rows: Cell[][],
  mapping: Mapping,
): { valid: ValidRow[]; errors: RowError[] } {
  const index = new Map<ImportField, number>();
  for (const f of IMPORT_FIELDS) {
    const h = mapping[f];
    if (h) index.set(f, headers.indexOf(h));
  }
  const valid: ValidRow[] = [];
  const errors: RowError[] = [];
  const seenSku = new Map<string, number>();

  rows.forEach((cells, i) => {
    const row = i + 2; // 1-based, header is row 1
    const raw: Record<string, string> = {};
    let rowFailed = false;
    for (const [field, col] of index) {
      const cell = cells[col] ?? '';
      if (typeof cell !== 'string') {
        errors.push({ row, field, message: 'Formulas are not allowed; paste values instead' });
        rowFailed = true;
      } else if (looksLikeFormula(cell)) {
        errors.push({ row, field, message: 'Cell starts with =, +, - or @ (possible formula injection)' });
        rowFailed = true;
      } else {
        raw[field] = cell;
      }
    }
    if (rowFailed) return;
    if (Object.values(raw).every((v) => v === '')) return; // blank line

    const parsed = rowSchema.safeParse(raw);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) errors.push({ row, field: String(issue.path[0] ?? ''), message: issue.message });
      return;
    }
    const d = parsed.data;
    if (d.discountPrice !== undefined && Number(d.discountPrice) > Number(d.price)) {
      errors.push({ row, field: 'discountPrice', message: 'Discount price cannot exceed price' });
      return;
    }
    const dupe = seenSku.get(d.sku.toLowerCase());
    if (dupe) {
      errors.push({ row, field: 'sku', message: `Duplicate SKU (first seen on row ${dupe})` });
      return;
    }
    seenSku.set(d.sku.toLowerCase(), row);
    valid.push({ row, ...d } as ValidRow);
  });
  return { valid, errors };
}
