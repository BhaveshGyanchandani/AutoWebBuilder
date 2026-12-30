import { randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { Prisma, UserRole, newCustomerId, type RefreshToken, type User } from '@website-platform/database';
import { PrismaService } from '../prisma/prisma.service';
import { slugify } from '../common/slug';

export class EmailTakenError extends Error {}

const userWithTenant = { include: { tenant: true } } satisfies Prisma.UserDefaultArgs;
export type UserWithTenant = Prisma.UserGetPayload<typeof userWithTenant>;

function uniqueTargets(e: unknown): string[] | null {
  if (!(e instanceof Prisma.PrismaClientKnownRequestError) || e.code !== 'P2002') return null;
  const t = e.meta?.target;
  return Array.isArray(t) ? t.map(String) : typeof t === 'string' ? [t] : [];
}

/**
 * All Prisma access for auth lives here. Auth is the one module that legitimately queries
 * across tenants (login happens before a tenant is known); every tenant-owned module added
 * later must filter by `tenantId` in its own repository.
 */
@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  findUserByEmail(email: string): Promise<UserWithTenant | null> {
    return this.prisma.user.findUnique({ where: { email }, ...userWithTenant });
  }

  findUserById(id: string): Promise<UserWithTenant | null> {
    return this.prisma.user.findUnique({ where: { id }, ...userWithTenant });
  }

  /** Self-serve signup: one new tenant + its owner, atomically. Slug collisions retry with a suffix. */
  async createTenantWithOwner(input: {
    businessName: string;
    email: string;
    passwordHash: string;
  }): Promise<UserWithTenant> {
    const base = slugify(input.businessName);
    for (let attempt = 0; attempt < 5; attempt++) {
      const slug = attempt === 0 ? base : `${base.slice(0, 33)}-${randomBytes(3).toString('hex')}`;
      try {
        return await this.prisma.user.create({
          data: {
            email: input.email,
            passwordHash: input.passwordHash,
            role: UserRole.TENANT_OWNER,
            tenant: { create: { name: input.businessName, slug } },
          },
          ...userWithTenant,
        });
      } catch (e) {
        const targets = uniqueTargets(e);
        if (!targets) throw e;
        if (targets.some((t) => t.includes('email'))) throw new EmailTakenError();
        if (!targets.some((t) => t.includes('slug'))) throw e;
        // slug taken: loop and try a suffixed one
      }
    }
    throw new Error('Could not allocate a unique tenant slug');
  }

  findAccountByGoogleSub(googleSub: string): Promise<{ tenant: { users: User[] } } | null> {
    return this.prisma.customerAccount.findUnique({ where: { googleSub }, include: { tenant: { include: { users: true } } } });
  }

  /** First Google sign-in: our customer ID, the owner user and the master record, then their own schema. */
  async createGoogleCustomer(google: { sub: string; email: string; name: string }): Promise<UserWithTenant> {
    const id = newCustomerId();
    const user = await this.prisma.user.create({
      data: {
        email: google.email,
        role: UserRole.TENANT_OWNER,
        tenant: {
          create: {
            id,
            name: google.name.slice(0, 80),
            slug: `${slugify(google.name).slice(0, 33)}-${id.slice(-6)}`,
            account: { create: { googleSub: google.sub, email: google.email } },
          },
        },
      },
      ...userWithTenant,
    });
    try {
      await this.prisma.provisionCustomer(id);
    } catch (e) {
      await this.prisma.tenant.delete({ where: { id } }); // leave nothing half-made; the next sign-in retries
      throw e;
    }
    return user;
  }

  /**
   * An email/password account signing in with Google for the first time. The password and open
   * sessions are dropped: someone else may have registered this address before its real owner.
   */
  async linkGoogle(user: UserWithTenant, google: { sub: string; email: string }): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.customerAccount.create({ data: { customerId: user.tenantId, googleSub: google.sub, email: google.email } }),
      this.prisma.user.update({ where: { id: user.id }, data: { passwordHash: null } }),
      this.prisma.refreshToken.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } }),
    ]);
  }

  async promoteToPlatformAdmin(userId: string): Promise<void> {
    await this.prisma.user.update({ where: { id: userId }, data: { role: UserRole.PLATFORM_ADMIN } });
  }

  createRefreshToken(data: {
    userId: string;
    tenantId: string;
    familyId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<RefreshToken> {
    return this.prisma.refreshToken.create({ data });
  }

  findRefreshToken(tokenHash: string): Promise<RefreshToken | null> {
    return this.prisma.refreshToken.findUnique({ where: { tokenHash } });
  }

  /**
   * Atomically retire `oldId` and mint its successor in the same family. Returns false if
   * someone else already consumed `oldId` (parallel refresh / replay) — the caller must treat
   * that as token reuse.
   */
  async rotateRefreshToken(
    oldId: string,
    next: { userId: string; tenantId: string; familyId: string; tokenHash: string; expiresAt: Date },
  ): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const { count } = await tx.refreshToken.updateMany({
        where: { id: oldId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      if (count !== 1) return false;
      await tx.refreshToken.create({ data: next });
      return true;
    });
  }

  async revokeFamily(familyId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  /** Housekeeping hook (called opportunistically on login) so the table doesn't grow forever. */
  async deleteExpiredRefreshTokens(): Promise<void> {
    await this.prisma.refreshToken.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  }
}
