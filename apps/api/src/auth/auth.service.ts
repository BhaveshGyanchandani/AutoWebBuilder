import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { AuthResponse, AuthUserDto, AuthenticatedUser } from '@website-platform/types';
import type { LoginInput, RegisterInput } from '@website-platform/validation';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/env';
import { AuthRepository, EmailTakenError, type UserWithTenant } from './auth.repository';
import { GoogleVerifier } from './google-verifier';
import { PasswordService } from './password.service';
import { TokenService } from './token.service';

export interface Session {
  response: AuthResponse;
  /** Raw refresh token — goes into the httpOnly cookie only, never into a response body. */
  refreshToken: string;
  refreshExpiresAt: Date;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly repo: AuthRepository,
    private readonly passwords: PasswordService,
    private readonly tokens: TokenService,
    private readonly google: GoogleVerifier,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  async register(input: RegisterInput): Promise<Session> {
    let user: UserWithTenant;
    try {
      user = await this.repo.createTenantWithOwner({
        businessName: input.businessName,
        email: input.email,
        passwordHash: await this.passwords.hash(input.password),
      });
    } catch (e) {
      if (e instanceof EmailTakenError) {
        throw new ConflictException('An account with this email already exists');
      }
      throw e;
    }
    this.logger.log({ userId: user.id, tenantId: user.tenantId }, 'tenant registered');
    return this.startSession(user);
  }

  async login(input: LoginInput): Promise<Session> {
    const user = await this.repo.findUserByEmail(input.email);
    // Always run a verify (against a dummy hash when the user is unknown) — see PasswordService.
    const ok = await this.passwords.verify(user?.passwordHash ?? null, input.password);
    if (!user || !ok) {
      this.logger.warn('failed login attempt');
      throw new UnauthorizedException('Invalid email or password');
    }
    this.assertActive(user);
    void this.repo.deleteExpiredRefreshTokens().catch(() => undefined);
    return this.startSession(user);
  }

  /** Sign in (or sign up) with a Google ID token. The Google account id, not the email, is the key. */
  async googleSignIn(credential: string): Promise<Session> {
    const identity = await this.google.verify(credential);
    const account = await this.repo.findAccountByGoogleSub(identity.sub);
    let user: UserWithTenant | null = null;
    if (account) {
      const owner = account.tenant.users.find((u) => u.role === 'TENANT_OWNER' || u.role === 'PLATFORM_ADMIN');
      user = owner ? await this.repo.findUserById(owner.id) : null;
    } else {
      user = await this.repo.findUserByEmail(identity.email);
      if (user) await this.repo.linkGoogle(user, identity);
      else user = await this.repo.createGoogleCustomer(identity);
    }
    if (!user) throw new UnauthorizedException('This account can no longer sign in');
    this.assertActive(user);
    // Only here: Google has verified the address. Password sign-up proves nothing about who owns it.
    if (this.config.SEED_ADMIN_EMAIL === identity.email && user.role === 'TENANT_OWNER') {
      await this.repo.promoteToPlatformAdmin(user.id);
      user = { ...user, role: 'PLATFORM_ADMIN' };
      this.logger.log({ userId: user.id }, 'platform owner signed in with Google: granted platform admin');
    }
    return this.startSession(user);
  }

  /** Rotate: consume the presented refresh token, issue a new pair. Replay of an old one kills the whole login. */
  async refresh(rawToken: string | undefined): Promise<Session> {
    if (!rawToken) throw new UnauthorizedException('Missing refresh token');

    const stored = await this.repo.findRefreshToken(this.tokens.hashRefreshToken(rawToken));
    if (!stored) throw new UnauthorizedException('Invalid refresh token');

    if (stored.revokedAt) {
      // A rotated-out token is being replayed: assume theft and end every token in the family.
      await this.repo.revokeFamily(stored.familyId);
      this.logger.warn({ userId: stored.userId, familyId: stored.familyId }, 'refresh token reuse detected');
      throw new UnauthorizedException('Invalid refresh token');
    }
    if (stored.expiresAt <= new Date()) throw new UnauthorizedException('Refresh token expired');

    const user = await this.repo.findUserById(stored.userId);
    if (!user) throw new UnauthorizedException('Invalid refresh token');
    this.assertActive(user);

    const next = this.tokens.newRefreshToken();
    const expiresAt = this.refreshExpiry();
    const rotated = await this.repo.rotateRefreshToken(stored.id, {
      userId: user.id,
      tenantId: user.tenantId,
      familyId: stored.familyId,
      tokenHash: next.hash,
      expiresAt,
    });
    if (!rotated) {
      await this.repo.revokeFamily(stored.familyId);
      throw new UnauthorizedException('Invalid refresh token');
    }
    return this.buildSession(user, next.raw, expiresAt);
  }

  /** Idempotent: unknown / already-revoked tokens are fine, the cookie is cleared regardless. */
  async logout(rawToken: string | undefined): Promise<void> {
    if (!rawToken) return;
    const stored = await this.repo.findRefreshToken(this.tokens.hashRefreshToken(rawToken));
    if (stored) await this.repo.revokeFamily(stored.familyId);
  }

  async me(identity: AuthenticatedUser): Promise<AuthUserDto> {
    const user = await this.repo.findUserById(identity.userId);
    // Token claims are re-checked against the DB: a deleted/suspended user stops working here.
    if (!user || user.tenantId !== identity.tenantId) throw new UnauthorizedException();
    this.assertActive(user);
    return this.toDto(user);
  }

  private assertActive(user: UserWithTenant): void {
    if (user.status !== 'ACTIVE' || user.tenant.status !== 'ACTIVE') {
      throw new ForbiddenException('This account is disabled');
    }
  }

  private refreshExpiry(): Date {
    return new Date(Date.now() + this.config.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000);
  }

  private async startSession(user: UserWithTenant): Promise<Session> {
    const refresh = this.tokens.newRefreshToken();
    const expiresAt = this.refreshExpiry();
    await this.repo.createRefreshToken({
      userId: user.id,
      tenantId: user.tenantId,
      familyId: randomUUID(),
      tokenHash: refresh.hash,
      expiresAt,
    });
    return this.buildSession(user, refresh.raw, expiresAt);
  }

  private async buildSession(user: UserWithTenant, refreshToken: string, refreshExpiresAt: Date): Promise<Session> {
    const accessToken = await this.tokens.signAccess({
      userId: user.id,
      tenantId: user.tenantId,
      role: user.role,
    });
    return {
      response: { accessToken, expiresIn: this.tokens.accessTtlSeconds, user: this.toDto(user) },
      refreshToken,
      refreshExpiresAt,
    };
  }

  private toDto(user: UserWithTenant): AuthUserDto {
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      tenant: { id: user.tenant.id, name: user.tenant.name, slug: user.tenant.slug },
    };
  }
}
