import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@website-platform/database';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.factory';
import { PrismaService } from '../src/prisma/prisma.service';
import { Roles } from '../src/common/decorators/roles.decorator';
import { Controller, Get, Module } from '@nestjs/common';

// A throwaway controller to prove RolesGuard works end to end.
@Controller('test-roles')
class RolesProbeController {
  @Get('admin-only')
  @Roles('PLATFORM_ADMIN')
  adminOnly() {
    return { ok: true };
  }
}
@Module({ controllers: [RolesProbeController] })
class RolesProbeModule {}

const PASSWORD = 'correct horse battery';

describe('auth + api foundation (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let n = 0;
  const email = () => `user${Date.now()}_${n++}@example.com`;
  const http = () => request(app.getHttpServer());

  const cookieOf = (res: request.Response): string | undefined =>
    (res.headers['set-cookie'] as unknown as string[] | undefined)?.find((c) => c.startsWith('refresh_token='));
  const cookieValue = (res: request.Response) => cookieOf(res)?.split(';')[0];

  async function register(overrides: Record<string, unknown> = {}) {
    const body = { email: email(), password: PASSWORD, businessName: 'ABC Furniture', ...overrides };
    const res = await http().post('/api/auth/register').send(body);
    return { res, body };
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule, RolesProbeModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('health', () => {
    it('GET /api/health is public and reports DB up', async () => {
      const res = await http().get('/api/health').expect(200);
      expect(res.body).toMatchObject({ status: 'ok', checks: { database: 'up' } });
    });
  });

  describe('error handling', () => {
    it('returns a uniform error body without stack traces', async () => {
      const res = await http().get('/api/nope').expect(404);
      expect(res.body).toMatchObject({ statusCode: 404, error: 'Not Found' });
      expect(JSON.stringify(res.body)).not.toMatch(/at .*\.ts|node_modules/);
    });

    it('rejects malformed JSON with 400', async () => {
      const res = await http()
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .send('{"email": ')
        .expect(400);
      expect(res.body).toMatchObject({ statusCode: 400, error: 'Bad Request' });
    });

    it('sets security headers', async () => {
      const res = await http().get('/api/health');
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['x-powered-by']).toBeUndefined();
    });
  });

  describe('register', () => {
    it('creates a tenant + owner, returns an access token and sets a hardened refresh cookie', async () => {
      const { res, body } = await register({ businessName: 'Café Ünïcode & Sons!' });
      expect(res.status).toBe(201);
      expect(res.body.accessToken).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({
        email: body.email,
        role: 'TENANT_OWNER',
        tenant: { name: 'Café Ünïcode & Sons!', slug: 'cafe-unicode-sons' },
      });
      expect(res.body.refreshToken).toBeUndefined();
      const cookie = cookieOf(res)!;
      expect(cookie).toMatch(/HttpOnly/i);
      expect(cookie).toMatch(/SameSite=Lax/i);
      expect(cookie).toMatch(/Path=\/api\/auth/);

      // password stored as an argon2 hash, never plaintext
      const row = await prisma.user.findUniqueOrThrow({ where: { email: body.email } });
      expect(row.passwordHash).toMatch(/^\$argon2id\$/);
      expect(row.passwordHash).not.toContain(PASSWORD);
    });

    it('gives colliding business names distinct slugs', async () => {
      const a = await register({ businessName: 'Slug Collision Co' });
      const b = await register({ businessName: 'Slug Collision Co' });
      expect(a.res.body.user.tenant.slug).toBe('slug-collision-co');
      expect(b.res.body.user.tenant.slug).toMatch(/^slug-collision-co-[0-9a-f]{6}$/);
    });

    it('never hands out a reserved slug', async () => {
      const { res } = await register({ businessName: 'Admin' });
      expect(res.body.user.tenant.slug).toBe('admin-site');
    });

    it('rejects a duplicate email (case-insensitive) with 409', async () => {
      const { body } = await register();
      const res = await http()
        .post('/api/auth/register')
        .send({ ...body, email: body.email.toUpperCase() });
      expect(res.status).toBe(409);
    });

    it.each([
      [{ password: 'short' }, 'password'],
      [{ email: 'not-an-email' }, 'email'],
      [{ businessName: '' }, 'businessName'],
      [{ role: 'PLATFORM_ADMIN' }, ''], // unknown keys (mass assignment) are rejected, not ignored
    ])('rejects invalid input %j', async (override, path) => {
      const { res } = await register(override);
      expect(res.status).toBe(400);
      expect(res.body.details.map((d: { path: string }) => d.path)).toContain(path);
    });
  });

  describe('login / me / refresh / logout', () => {
    it('full lifecycle: login → me → refresh (rotates) → logout (invalidates)', async () => {
      const { body } = await register();

      const login = await http().post('/api/auth/login').send({ email: body.email, password: PASSWORD }).expect(200);
      const access: string = login.body.accessToken;
      const refreshCookie = cookieValue(login)!;
      expect(login.headers['cache-control']).toBe('no-store');

      const me = await http().get('/api/auth/me').set('Authorization', `Bearer ${access}`).expect(200);
      expect(me.body).toMatchObject({ email: body.email, role: 'TENANT_OWNER' });
      expect(me.body.passwordHash).toBeUndefined();

      const refreshed = await http().post('/api/auth/refresh').set('Cookie', refreshCookie).expect(200);
      const newCookie = cookieValue(refreshed)!;
      expect(newCookie).not.toBe(refreshCookie); // rotated
      await http()
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${refreshed.body.accessToken}`)
        .expect(200);

      // old (rotated-out) token no longer works
      await http().post('/api/auth/refresh').set('Cookie', refreshCookie).expect(401);

      await http().post('/api/auth/logout').set('Cookie', newCookie).expect(204);
    });

    it('detects refresh-token reuse and revokes the whole token family', async () => {
      const { body } = await register();
      const login = await http().post('/api/auth/login').send({ email: body.email, password: PASSWORD });
      const first = cookieValue(login)!;
      const second = cookieValue(await http().post('/api/auth/refresh').set('Cookie', first).expect(200))!;

      await http().post('/api/auth/refresh').set('Cookie', first).expect(401); // replay of rotated token…
      await http().post('/api/auth/refresh').set('Cookie', second).expect(401); // …kills the newest one too
    });

    it('logout invalidates the refresh token server-side', async () => {
      const { res } = await register();
      const cookie = cookieValue(res)!;
      await http().post('/api/auth/logout').set('Cookie', cookie).expect(204);
      await http().post('/api/auth/refresh').set('Cookie', cookie).expect(401);
    });

    it('logout without a cookie is a harmless 204', async () => {
      await http().post('/api/auth/logout').expect(204);
    });

    it('refresh without or with a bogus cookie is 401', async () => {
      await http().post('/api/auth/refresh').expect(401);
      await http().post('/api/auth/refresh').set('Cookie', 'refresh_token=garbage').expect(401);
    });

    it('rejects expired refresh tokens', async () => {
      const { res } = await register();
      await prisma.refreshToken.updateMany({ where: { tenantId: res.body.user.tenant.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
      await http().post('/api/auth/refresh').set('Cookie', cookieValue(res)!).expect(401);
    });

    it('wrong password and unknown email give the same 401 message', async () => {
      const { body } = await register();
      const wrong = await http().post('/api/auth/login').send({ email: body.email, password: 'nope-nope-nope' });
      const unknown = await http().post('/api/auth/login').send({ email: 'ghost@example.com', password: 'nope-nope-nope' });
      expect(wrong.status).toBe(401);
      expect(unknown.status).toBe(401);
      expect(wrong.body.message).toBe(unknown.body.message);
    });

    it('blocks login and refresh for a suspended tenant', async () => {
      const { res, body } = await register();
      await prisma.tenant.update({ where: { id: res.body.user.tenant.id }, data: { status: 'SUSPENDED' } });
      await http().post('/api/auth/login').send({ email: body.email, password: PASSWORD }).expect(403);
      await http().post('/api/auth/refresh').set('Cookie', cookieValue(res)!).expect(403);
      await http().get('/api/auth/me').set('Authorization', `Bearer ${res.body.accessToken}`).expect(403);
    });
  });

  describe('AuthGuard', () => {
    it('401s without a token, with garbage, and with a token signed by another key', async () => {
      await http().get('/api/auth/me').expect(401);
      await http().get('/api/auth/me').set('Authorization', 'Bearer garbage').expect(401);
      await http().get('/api/auth/me').set('Authorization', 'Basic abc').expect(401);

      const forged = await new JwtService().signAsync(
        { sub: 'x', tenantId: 'y', role: 'PLATFORM_ADMIN' },
        { secret: 'a-completely-different-secret-value-1234' },
      );
      await http().get('/api/auth/me').set('Authorization', `Bearer ${forged}`).expect(401);
    });

    it('rejects an unsigned (alg=none) token', async () => {
      const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
      const none = `${b64({ alg: 'none', typ: 'JWT' })}.${b64({ sub: 'x', tenantId: 'y', role: 'PLATFORM_ADMIN' })}.`;
      await http().get('/api/auth/me').set('Authorization', `Bearer ${none}`).expect(401);
    });

    it('rejects a validly-signed token with an unknown role claim', async () => {
      const t = await new JwtService().signAsync(
        { sub: 'x', tenantId: 'y', role: 'GOD' },
        { secret: process.env.JWT_ACCESS_SECRET },
      );
      await http().get('/api/auth/me').set('Authorization', `Bearer ${t}`).expect(401);
    });
  });

  describe('RolesGuard', () => {
    it('lets a PLATFORM_ADMIN in and keeps a tenant owner out', async () => {
      const admin = await prisma.user.create({
        data: {
          email: email(),
          passwordHash: 'x',
          role: UserRole.PLATFORM_ADMIN,
          tenant: { create: { name: 'Platform HQ', slug: `hq-${Date.now()}` } },
        },
      });
      const adminToken = await new JwtService().signAsync(
        { sub: admin.id, tenantId: admin.tenantId, role: admin.role },
        { secret: process.env.JWT_ACCESS_SECRET },
      );
      await http().get('/api/test-roles/admin-only').set('Authorization', `Bearer ${adminToken}`).expect(200);

      const { res } = await register();
      await http()
        .get('/api/test-roles/admin-only')
        .set('Authorization', `Bearer ${res.body.accessToken}`)
        .expect(403);
      await http().get('/api/test-roles/admin-only').expect(401);
    });
  });
});
