import { BadRequestException, Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { AuthenticatedUser } from '@website-platform/types';
import { TEMPLATE_DEFINITIONS, VERTICALS } from '@website-platform/templates';
import { z } from 'zod';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { PrismaService } from '../prisma/prisma.service';
import { WebsitesService } from '../websites/websites.service';

const verticalIds = VERTICALS.map((v) => v.id) as [string, ...string[]];

const onboardingSchema = z
  .object({ vertical: z.enum(verticalIds), templateId: z.string().max(64), businessName: z.string().trim().min(2).max(80) })
  .strict();

const enquirySchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().toLowerCase().email().max(200),
    phone: z.string().trim().max(30).optional(),
    vertical: z.enum(verticalIds).optional(),
    message: z.string().trim().min(5).max(2000),
  })
  .strict();

@Controller()
export class OnboardingController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly websites: WebsitesService,
  ) {}

  /** The tree of branches and their template leaves. */
  @Public()
  @Get('catalog/tree')
  tree() {
    return VERTICALS.map((v) => ({
      id: v.id,
      label: v.label,
      group: v.group,
      description: v.description,
      templates: TEMPLATE_DEFINITIONS.filter((d) => (v.templates as readonly string[]).includes(d.metadata.id)).map((d) => ({
        id: d.metadata.id,
        name: d.metadata.name,
        description: d.metadata.description,
      })),
    }));
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @HttpCode(201)
  @Post('enquiries')
  async enquire(@Body(new ZodValidationPipe(enquirySchema)) body: z.infer<typeof enquirySchema>) {
    await this.prisma.enquiry.create({ data: body });
    return { received: true };
  }

  /** Enquiries are read by the platform operator only. */
  @Get('enquiries')
  @Roles('PLATFORM_ADMIN')
  list() {
    return this.prisma.enquiry.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
  }

  /** Records the chosen branch and leaf, and creates the website in the customer's data. */
  @Post('onboarding')
  @Roles('TENANT_OWNER', 'TENANT_ADMIN')
  async onboard(@CurrentUser() u: AuthenticatedUser, @Body(new ZodValidationPipe(onboardingSchema)) body: z.infer<typeof onboardingSchema>) {
    const branch = VERTICALS.find((v) => v.id === body.vertical)!;
    if (!(branch.templates as readonly string[]).includes(body.templateId)) {
      throw new BadRequestException('That template does not belong to this kind of shop');
    }
    const site = await this.websites.create(u.tenantId, { templateId: body.templateId, companyName: body.businessName, businessType: branch.label });
    // Only accounts with a master record (Google sign-in) have one to update.
    await this.prisma.customerAccount.updateMany({
      where: { customerId: u.tenantId },
      data: { vertical: branch.id, templateId: body.templateId, websiteId: site.id },
    });
    return { websiteId: site.id, customerId: u.tenantId };
  }
}
