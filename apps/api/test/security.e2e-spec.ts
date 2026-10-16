import { Controller, Get, Module, type INestApplication } from '@nestjs/common';
import { Writable } from 'node:stream';
import pino from 'pino';
import request from 'supertest';
import { LOG_REDACT } from '../src/common/logging';
import { Public } from '../src/common/decorators/public.decorator';
import { loadConfig } from '../src/config/env';
import { createTestApp, PASSWORD, registerTenant } from './helpers';

@Controller('boom')
class BoomController {
  @Public()
  @Get()
  boom(): never {
    throw new Error('connection to postgres://user:hunter2@db failed');
  }
}
@Module({ controllers: [BoomController] })
class BoomModule {}

describe('SECURITY.md checklist (Step 15)', () => {
  describe('configuration & secrets', () => {
    const base = { DATABASE_URL: 'postgresql://x', JWT_ACCESS_SECRET: 'a'.repeat(40) };

    it('refuses to boot with a missing, short or placeholder secret', () => {
      expect(() => loadConfig({ DATABASE_URL: 'x' })).toThrow(/JWT_ACCESS_SECRET/);
      expect(() => loadConfig({ ...base, JWT_ACCESS_SECRET: 'short' })).toThrow(/at least 32/);
      expect(() => loadConfig({ ...base, NODE_ENV: 'production', JWT_ACCESS_SECRET: 'change-me-to-a-random-string-of-at-least-32-chars' })).toThrow(/placeholder/);
      expect(() => loadConfig({ NODE_ENV: 'production', JWT_ACCESS_SECRET: base.JWT_ACCESS_SECRET })).toThrow(/DATABASE_URL/);
    });

    it('treats .env.example placeholders as "not configured" (AI off, local storage)', () => {
      const c = loadConfig({ ...base, AI_API_KEY: 'change-me', STORAGE_ENDPOINT: 'https://<account-id>.r2.cloudflarestorage.com', STORAGE_BUCKET: 'b', STORAGE_ACCESS_KEY_ID: 'change-me', STORAGE_SECRET_ACCESS_KEY: 'change-me' });
      expect(c.aiEnabled).toBe(false);
      expect(c.storageDriver).toBe('local');
      const real = loadConfig({ ...base, AI_API_KEY: 'sk-real', STORAGE_ENDPOINT: 'https://s3.example.com', STORAGE_BUCKET: 'b', STORAGE_ACCESS_KEY_ID: 'k', STORAGE_SECRET_ACCESS_KEY: 's' });
      expect(real.aiEnabled).toBe(true);
      expect(real.storageDriver).toBe('s3');
    });

    it('secure cookies default on in production only', () => {
      expect(loadConfig({ ...base, NODE_ENV: 'production' }).cookieSecure).toBe(true);
      expect(loadConfig({ ...base, NODE_ENV: 'development' }).cookieSecure).toBe(false);
    });
  });

  describe('logging', () => {
    it('redacts credentials from log lines', async () => {
      const lines: string[] = [];
      const log = pino({ redact: LOG_REDACT }, new Writable({ write: (c, _e, cb) => { lines.push(String(c)); cb(); } }));
      log.info({ req: { headers: { authorization: 'Bearer SECRET-TOKEN', cookie: 'refresh_token=SECRET-COOKIE' }, body: { password: 'SECRET-PW' } }, res: { headers: { 'set-cookie': ['refresh_token=SECRET-SET'] } }, user: { password: 'SECRET-PW2', passwordHash: '$argon2id$SECRET-HASH' }, session: { accessToken: 'SECRET-AT', refreshToken: 'SECRET-RT' } }, 'x');
      const out = lines.join('');
      expect(out).not.toMatch(/SECRET/);
      expect(out).toContain('[redacted]');
    });
  });

  describe('production behaviour', () => {
    let app: INestApplication;
    const saved = { ...process.env };
    beforeAll(async () => {
      process.env.NODE_ENV = 'production';
      process.env.LOG_LEVEL = 'silent';
      ({ app } = await createTestApp(undefined, [BoomModule]));
    });
    afterAll(async () => {
      await app.close();
      process.env = saved;
    });

    it('never leaks stack traces or internal error text', async () => {
      const res = await request(app.getHttpServer()).get('/api/boom').expect(500);
      expect(res.body).toMatchObject({ statusCode: 500, message: 'Internal server error' });
      expect(JSON.stringify(res.body)).not.toMatch(/hunter2|postgres:|at .*\.ts/);
    });

    it('sets the refresh cookie as Secure + HttpOnly', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/auth/register')
        .send({ email: `sec${Date.now()}@example.com`, password: PASSWORD, businessName: 'Secure Co' })
        .expect(201);
      const cookie = (res.headers['set-cookie'] as unknown as string[]).find((c) => c.startsWith('refresh_token='))!;
      expect(cookie).toMatch(/; Secure/i);
      expect(cookie).toMatch(/; HttpOnly/i);
      expect(cookie).toMatch(/SameSite=Lax/i);
    });
  });

  describe('error handling', () => {
    it('hides internals of unexpected exceptions', async () => {
      // exercise the filter directly through a route that throws a non-HTTP error
      const { AllExceptionsFilter } = await import('../src/common/filters/all-exceptions.filter');
      const filter = new AllExceptionsFilter();
      let sent: { status: number; body: any } | undefined;
      const res = { status(s: number) { sent = { status: s, body: undefined }; return this; }, json(b: unknown) { sent!.body = b; } };
      filter.catch(new Error('connection to postgres://user:hunter2@db failed'), {
        switchToHttp: () => ({ getResponse: () => res, getRequest: () => ({ method: 'GET', url: '/x', id: 'r1' }) }),
      } as never);
      expect(sent!.status).toBe(500);
      expect(sent!.body).toEqual({ statusCode: 500, error: 'Internal Server Error', message: 'Internal server error', requestId: 'r1' });
    });
  });

  describe('HTTP hardening', () => {
    let app: INestApplication;
    beforeAll(async () => ({ app } = await createTestApp()));
    afterAll(() => app.close());
    const http = () => request(app.getHttpServer());

    it('CORS: credentials only for the platform origin, none for strangers', async () => {
      const ok = await http().options('/api/auth/me').set('Origin', 'http://localhost:3100').set('Access-Control-Request-Method', 'GET');
      expect(ok.headers['access-control-allow-origin']).toBe('http://localhost:3100');
      expect(ok.headers['access-control-allow-credentials']).toBe('true');
      const evil = await http().options('/api/auth/me').set('Origin', 'https://evil.example').set('Access-Control-Request-Method', 'GET');
      expect(evil.headers['access-control-allow-origin']).toBeUndefined();
    });

    it('sends security headers on API responses', async () => {
      const res = await http().get('/api/health');
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      expect(res.headers['strict-transport-security']).toBeDefined();
      expect(res.headers['x-frame-options']).toBeDefined();
      expect(res.headers['x-powered-by']).toBeUndefined();
    });

    it('rejects oversized JSON bodies', async () => {
      const big = JSON.stringify({ email: 'a@b.co', password: 'x'.repeat(300_000) });
      await http().post('/api/auth/login').set('Content-Type', 'application/json').send(big).expect(413);
    });

    it('requires authentication on every non-public route', async () => {
      const routes: Array<[string, string]> = [
        ['get', '/api/websites'], ['get', '/api/products'], ['get', '/api/categories'], ['get', '/api/inventory'],
        ['get', '/api/orders'], ['get', '/api/customers'], ['get', '/api/templates'], ['get', '/api/dashboard/summary'],
        ['post', '/api/uploads'], ['post', '/api/products/import'], ['post', '/api/ai/generate-content'],
        ['get', '/api/websites/x/deployments'], ['post', '/api/websites/x/deploy'], ['get', '/api/imports/x'], ['get', '/api/auth/me'],
      ];
      for (const [m, path] of routes) {
        const res = await (http() as any)[m](path);
        expect({ path, status: res.status }).toEqual({ path, status: 401 });
      }
    });

    it('SQL-injection-style input is treated as data', async () => {
      const t = await registerTenant(app, 'Inject Co');
      const res = await http().get("/api/products?search=' OR 1=1; DROP TABLE products;--").set({ Authorization: `Bearer ${t.token}` }).expect(200);
      expect(res.body.total).toBe(0);
      await http().post('/api/auth/login').send({ email: "admin'--@example.com", password: "' OR '1'='1" }).expect(401);
    });
  });

  describe('rate limiting', () => {
    it('throttles credential endpoints per IP', async () => {
      const prev = process.env.RATE_LIMIT_AUTH_PER_MIN;
      process.env.RATE_LIMIT_AUTH_PER_MIN = '3';
      const { app } = await createTestApp();
      try {
        const attempt = () => request(app.getHttpServer()).post('/api/auth/login').send({ email: 'nobody@example.com', password: 'wrong-password' });
        const statuses = [];
        for (let i = 0; i < 5; i++) statuses.push((await attempt()).status);
        expect(statuses).toEqual([401, 401, 401, 429, 429]);
        const limited = await attempt();
        expect(limited.body.message).toMatch(/too many requests/i);
        expect(limited.headers['retry-after']).toBeDefined();
      } finally {
        process.env.RATE_LIMIT_AUTH_PER_MIN = prev;
        await app.close();
      }
    });
  });
});
