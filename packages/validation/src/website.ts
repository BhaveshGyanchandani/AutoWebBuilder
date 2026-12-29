import { z } from 'zod';

const text = (max: number) => z.string().trim().min(1).max(max);

const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a #RRGGBB color');

export const themeSchema = z
  .object({
    primaryColor: hexColor.optional(),
    accentColor: hexColor.optional(),
    fontFamily: z.string().trim().max(60).regex(/^[A-Za-z0-9 ,'-]+$/).optional(),
  })
  .strict();

/** Business information form (docs/API.md "Example creation payload"). */
export const createWebsiteSchema = z
  .object({
    templateId: z.string().regex(/^[a-z0-9-]{3,64}$/),
    companyName: text(80),
    businessType: text(120),
    whatTheySell: text(500).optional(),
    businessGoal: text(300).optional(),
  })
  .strict();
export type CreateWebsiteInput = z.infer<typeof createWebsiteSchema>;

export const updateWebsiteSchema = z
  .object({
    companyName: text(80).optional(),
    businessType: text(120).optional(),
    whatTheySell: text(500).optional(),
    businessGoal: text(300).optional(),
    theme: themeSchema.optional(),
    /** Drop the owner's colours and font, going back to the design's own. */
    resetTheme: z.boolean().optional(),
    currency: z.string().regex(/^[A-Z]{3}$/, 'Use a 3-letter ISO currency code').optional(),
    logo: z.string().max(2048).regex(/^(https?:\/\/|\/(?!\/))\S+$/i, 'Use an http(s) or relative URL').nullable().optional(),
    status: z.enum(['DRAFT', 'ARCHIVED']).optional(), // PUBLISHED is set by the deployment flow only
  })
  .strict()
  .refine((v) => Object.keys(v).length > 0, 'No changes provided');
export type UpdateWebsiteInput = z.infer<typeof updateWebsiteSchema>;
