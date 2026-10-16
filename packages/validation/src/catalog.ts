import { z } from 'zod';

const MAX_MONEY = 1_000_000_000;

/** Accepts 12, 12.5 or "12.50"; rejects negatives, >2 decimals, NaN, huge values. Output: "12.50". */
export const moneySchema = z
  .union([z.number(), z.string().trim().regex(/^\d{1,12}(\.\d{1,2})?$/, 'Use a number with up to 2 decimals')])
  .transform((v, ctx) => {
    const n = typeof v === 'number' ? v : Number(v);
    if (!Number.isFinite(n) || n < 0 || n >= MAX_MONEY || Math.round(n * 100) / 100 !== n) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Invalid amount' });
      return z.NEVER;
    }
    return n.toFixed(2);
  });

const name = z.string().trim().min(1).max(200);
export const skuSchema = z.string().trim().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/, 'SKU: letters, digits, . _ - (max 64)');
const id = z.string().min(1).max(40);

export const attributesSchema = z
  .record(z.string().regex(/^[A-Za-z0-9 _.-]{1,40}$/), z.union([z.string().max(300), z.number().finite(), z.boolean()]))
  .refine((o) => Object.keys(o).length <= 20, 'At most 20 attributes');

const productBase = z.object({
  name,
  sku: skuSchema,
  description: z.string().trim().max(5000).nullish(),
  price: moneySchema,
  discountPrice: moneySchema.nullish(),
  categoryId: id.nullish(),
  status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']).default('DRAFT'),
  attributes: attributesSchema.nullish(),
});

const discountOk = (p: { price?: string; discountPrice?: string | null }) =>
  p.discountPrice == null || p.price === undefined || Number(p.discountPrice) <= Number(p.price);

export const createProductSchema = productBase
  .extend({
    stock: z.number().int().min(0).max(10_000_000).default(0),
    lowStockThreshold: z.number().int().min(0).max(1_000_000).default(5),
  })
  .strict()
  .refine(discountOk, { message: 'Discount price cannot exceed price', path: ['discountPrice'] });
export type CreateProductInput = z.infer<typeof createProductSchema>;

export const updateProductSchema = productBase
  .partial()
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'No changes provided')
  .refine(discountOk, { message: 'Discount price cannot exceed price', path: ['discountPrice'] });
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

const pageParams = {
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
};

export const listProductsQuery = z.object({
  ...pageParams,
  search: z.string().trim().max(100).optional(),
  status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']).optional(),
  categoryId: id.optional(),
});
export type ListProductsQuery = z.infer<typeof listProductsQuery>;

export const pageQuery = z.object(pageParams);
export type PageQuery = z.infer<typeof pageQuery>;

export const categorySchema = z
  .object({ name: z.string().trim().min(1).max(80), description: z.string().trim().max(1000).nullish() })
  .strict();
export const updateCategorySchema = categorySchema.partial().strict().refine((v) => Object.keys(v).length > 0, 'No changes provided');
export type CategoryInput = z.infer<typeof categorySchema>;

export const adjustInventorySchema = z
  .object({
    set: z.number().int().min(0).max(10_000_000).optional(),
    adjust: z.number().int().min(-10_000_000).max(10_000_000).optional(),
    lowStockThreshold: z.number().int().min(0).max(1_000_000).optional(),
  })
  .strict()
  .refine((v) => !(v.set !== undefined && v.adjust !== undefined), 'Use either set or adjust, not both')
  .refine((v) => Object.keys(v).length > 0, 'No changes provided');
export type AdjustInventoryInput = z.infer<typeof adjustInventorySchema>;

export const listInventoryQuery = z.object({
  ...pageParams,
  lowStockOnly: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
});
export type ListInventoryQuery = z.infer<typeof listInventoryQuery>;

// ---------- Orders ----------

export const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const;
export type OrderStatusName = (typeof ORDER_STATUSES)[number];

/** Allowed status moves. DELIVERED and CANCELLED are terminal. */
export const ORDER_TRANSITIONS: Record<OrderStatusName, OrderStatusName[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PROCESSING', 'CANCELLED'],
  PROCESSING: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export const updateOrderStatusSchema = z.object({ status: z.enum(ORDER_STATUSES) }).strict();
export const listOrdersQuery = z.object({ ...pageParams, status: z.enum(ORDER_STATUSES).optional() });
export type ListOrdersQuery = z.infer<typeof listOrdersQuery>;

const line = (max: number) => z.string().trim().min(1).max(max);
export const checkoutSchema = z
  .object({
    customer: z.object({ name: line(120), email: z.string().trim().toLowerCase().email().max(254), phone: z.string().trim().max(30).optional() }).strict(),
    items: z.array(z.object({ productId: z.string().min(1).max(40), quantity: z.number().int().min(1).max(100) }).strict()).min(1).max(50),
    shippingAddress: z
      .object({
        line1: line(200),
        line2: z.string().trim().max(200).optional(),
        city: line(100),
        state: z.string().trim().max(100).optional(),
        postalCode: line(20),
        country: line(100),
      })
      .strict(),
    notes: z.string().trim().max(1000).optional(),
  })
  .strict();
export type CheckoutInput = z.infer<typeof checkoutSchema>;
