import { Body, Controller, HttpCode, Param, Post } from '@nestjs/common';
import { RATE_LIMIT_PRESETS } from '@website-platform/templates';
import { Throttle } from '@nestjs/throttler';
import { z } from 'zod';
import type { ContentUpdate } from '@website-platform/template-contract';
import type { AuthenticatedUser } from '@website-platform/types';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { OwnedResource } from '../tenancy/owned-resource.decorator';
import { AiService, type GenerationResult } from './ai.service';

const id = z.string().min(1).max(40);
const generateSchema = z.object({ websiteId: id, overwrite: z.boolean().optional() }).strict();
const editSchema = z
  .object({
    instruction: z.string().trim().min(3).max(500),
    section: z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{0,63}$/),
    fields: z.array(z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{0,63}$/)).max(20).optional(),
  })
  .strict();

// Model calls cost money: keep them on a short leash per IP.
const AI_THROTTLE = { default: { limit: () => Number(process.env.RATE_LIMIT_AI_PER_MIN) || RATE_LIMIT_PRESETS.ai, ttl: 60_000 } };

@Controller()
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Post('ai/generate-content')
  @HttpCode(200)
  @Throttle(AI_THROTTLE)
  @Roles('TENANT_OWNER', 'TENANT_ADMIN')
  generate(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(generateSchema)) body: z.infer<typeof generateSchema>,
  ): Promise<GenerationResult> {
    return this.ai.generateForWebsite(user.tenantId, body.websiteId, body.overwrite);
  }

  /** Returns validated proposals only. The client applies them via PATCH .../content (AI never writes). */
  @Post('websites/:websiteId/pages/:pageId/ai-edit')
  @HttpCode(200)
  @Throttle(AI_THROTTLE)
  @Roles('TENANT_OWNER', 'TENANT_ADMIN', 'TENANT_EDITOR')
  @OwnedResource('website', 'websiteId')
  @OwnedResource('page', 'pageId')
  async edit(
    @CurrentUser() user: AuthenticatedUser,
    @Param('websiteId') websiteId: string,
    @Param('pageId') pageId: string,
    @Body(new ZodValidationPipe(editSchema)) body: z.infer<typeof editSchema>,
  ): Promise<{ updates: ContentUpdate[] }> {
    return { updates: await this.ai.proposeEdit(user.tenantId, websiteId, pageId, body) };
  }
}
