import { createPublicKey, type JsonWebKey } from 'node:crypto';
import { Inject, Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { APP_CONFIG } from '../config/config.module';
import type { AppConfig } from '../config/env';

export interface GoogleIdentity {
  sub: string;
  email: string;
  name: string;
}

const CERTS_URL = 'https://www.googleapis.com/oauth2/v3/certs';

/** Verifies the ID token from Google's sign-in button: signature, issuer, audience, expiry. */
@Injectable()
export class GoogleVerifier {
  private keys = new Map<string, string>();

  constructor(
    private readonly jwt: JwtService,
    @Inject(APP_CONFIG) private readonly config: AppConfig,
  ) {}

  async verify(credential: string): Promise<GoogleIdentity> {
    const clientId = this.config.GOOGLE_CLIENT_ID;
    if (!clientId) throw new ServiceUnavailableException('Google sign-in is not set up yet');
    let claims: { sub?: string; email?: string; email_verified?: boolean; name?: string };
    try {
      const kid = (this.jwt.decode(credential, { complete: true }) as { header?: { kid?: string } } | null)?.header?.kid;
      const publicKey = kid ? await this.key(kid) : undefined;
      if (!publicKey) throw new Error('unknown signing key');
      claims = await this.jwt.verifyAsync(credential, {
        publicKey,
        algorithms: ['RS256'],
        audience: clientId,
        issuer: ['https://accounts.google.com', 'accounts.google.com'],
      });
    } catch {
      throw new UnauthorizedException('Google sign-in failed. Please try again.');
    }
    if (!claims.sub || !claims.email || claims.email_verified !== true) {
      throw new UnauthorizedException('Your Google account needs a verified email address');
    }
    const email = claims.email.toLowerCase();
    return { sub: claims.sub, email, name: claims.name ?? email.split('@')[0]! };
  }

  private async key(kid: string): Promise<string | undefined> {
    if (!this.keys.has(kid)) {
      const res = await fetch(CERTS_URL, { signal: AbortSignal.timeout(10_000) });
      const body = (await res.json()) as { keys: Array<JsonWebKey & { kid: string }> };
      this.keys = new Map(body.keys.map((k) => [k.kid, createPublicKey({ key: k, format: 'jwk' }).export({ type: 'spki', format: 'pem' }).toString()]));
    }
    return this.keys.get(kid);
  }
}
