import { Body, Controller, Get, Put, UnauthorizedException } from '@nestjs/common';
import type { AuthenticatedUser, ProfileDto } from '@website-platform/types';
import { z } from 'zod';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { PrismaService } from '../prisma/prisma.service';

/** An empty box clears the detail. */
const detail = (max: number) => z.string().trim().max(max).transform((v) => v || null);

const profileSchema = z
  .object({
    fullName: detail(80),
    phone: detail(30).refine((v) => v === null || /^\+?[0-9 ()-]{6,30}$/.test(v), 'Enter a valid phone number'),
    address: detail(200),
    city: detail(80),
    state: detail(80),
    postalCode: detail(20),
    country: detail(80),
    about: detail(500),
  })
  .strict();

/** The signed-in person's own details. The account is always the one in the token, never one named by the caller. */
@Controller('account/profile')
export class ProfileController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async read(@CurrentUser() u: AuthenticatedUser): Promise<ProfileDto> {
    const user = await this.prisma.user.findUnique({ where: { id: u.userId }, include: { tenant: true, profile: true } });
    if (!user || user.tenantId !== u.tenantId) throw new UnauthorizedException();
    const p = user.profile;
    return {
      email: user.email,
      businessName: user.tenant.name,
      memberSince: user.createdAt.toISOString(),
      fullName: p?.fullName ?? null,
      phone: p?.phone ?? null,
      address: p?.address ?? null,
      city: p?.city ?? null,
      state: p?.state ?? null,
      postalCode: p?.postalCode ?? null,
      country: p?.country ?? null,
      about: p?.about ?? null,
    };
  }

  @Put()
  async save(@CurrentUser() u: AuthenticatedUser, @Body(new ZodValidationPipe(profileSchema)) body: z.infer<typeof profileSchema>): Promise<ProfileDto> {
    await this.prisma.userProfile.upsert({ where: { userId: u.userId }, create: { userId: u.userId, ...body }, update: body });
    return this.read(u);
  }
}
