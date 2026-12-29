import { Body, Controller, Get, HttpCode, Inject, Post, Req, Res } from '@nestjs/common';
import { RATE_LIMIT_PRESETS } from '@website-platform/templates';
import { Throttle } from '@nestjs/throttler';
import type { CookieOptions, Request, Response } from 'express';
import { z } from 'zod';
import type { AuthResponse, AuthUserDto, AuthenticatedUser } from '@website-platform/types';
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
} from '@website-platform/validation';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { ZodValidationPipe } from '../common/pipes/zod-validation.pipe';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/env';
import { REFRESH_COOKIE, REFRESH_COOKIE_PATH } from './auth.constants';
import { AuthService, type Session } from './auth.service';

const googleSchema = z.object({ credential: z.string().min(20).max(5000) });

// Credential endpoints get a much tighter per-IP ceiling than the rest of the API.
// Resolved per request so it follows the (validated) env without DI inside a decorator.
const authLimit = () => Number(process.env.RATE_LIMIT_AUTH_PER_MIN) || RATE_LIMIT_PRESETS.auth;
const AUTH_THROTTLE = { default: { limit: authLimit, ttl: 60_000 } };
// Silent session resumption happens on every page load, so it gets a looser ceiling than password endpoints
// (a refresh token is a 256-bit secret; it cannot be brute-forced the way a password can).
const REFRESH_THROTTLE = { default: { limit: () => RATE_LIMIT_PRESETS.authRefresh, ttl: 60_000 } };

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  @Public()
  @Throttle(AUTH_THROTTLE)
  @Post('register')
  async register(
    @Body(new ZodValidationPipe(registerSchema)) body: RegisterInput,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponse> {
    return this.respond(res, await this.auth.register(body));
  }

  @Public()
  @Throttle(AUTH_THROTTLE)
  @HttpCode(200)
  @Post('login')
  async login(
    @Body(new ZodValidationPipe(loginSchema)) body: LoginInput,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponse> {
    return this.respond(res, await this.auth.login(body));
  }

  /** The client ID is public by design; the sign-in button needs it. */
  @Public()
  @Get('google/config')
  googleConfig(): { clientId: string | null } {
    return { clientId: this.config.GOOGLE_CLIENT_ID ?? null };
  }

  @Public()
  @Throttle(AUTH_THROTTLE)
  @HttpCode(200)
  @Post('google')
  async google(
    @Body(new ZodValidationPipe(googleSchema)) body: { credential: string },
    @Res({ passthrough: true }) res: Response,
  ): Promise<AuthResponse> {
    return this.respond(res, await this.auth.googleSignIn(body.credential));
  }

  @Public()
  @Throttle(REFRESH_THROTTLE)
  @HttpCode(200)
  @Post('refresh')
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<AuthResponse> {
    try {
      return this.respond(res, await this.auth.refresh(this.cookieOf(req)));
    } catch (e) {
      this.clearCookie(res); // a rejected token is dead; don't let the browser keep sending it
      throw e;
    }
  }

  @Public()
  @HttpCode(204)
  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    await this.auth.logout(this.cookieOf(req));
    this.clearCookie(res);
  }

  @Get('me')
  me(@CurrentUser() user: AuthenticatedUser): Promise<AuthUserDto> {
    return this.auth.me(user);
  }

  private respond(res: Response, session: Session): AuthResponse {
    res.cookie(REFRESH_COOKIE, session.refreshToken, { ...this.cookieOptions(), expires: session.refreshExpiresAt });
    res.setHeader('Cache-Control', 'no-store');
    return session.response;
  }

  private clearCookie(res: Response): void {
    res.clearCookie(REFRESH_COOKIE, this.cookieOptions());
  }

  private cookieOf(req: Request): string | undefined {
    const value: unknown = req.cookies?.[REFRESH_COOKIE];
    return typeof value === 'string' ? value : undefined;
  }

  private cookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      secure: this.config.cookieSecure,
      sameSite: 'lax',
      path: REFRESH_COOKIE_PATH,
    };
  }
}
