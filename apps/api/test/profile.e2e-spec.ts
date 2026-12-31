import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.factory';

describe('profile (e2e)', () => {
  let app: INestApplication;
  let n = 0;
  const http = () => request(app.getHttpServer());
  const blank = { fullName: '', phone: '', address: '', city: '', state: '', postalCode: '', country: '', about: '' };

  async function signUp() {
    const email = `profile${Date.now()}_${n++}@example.com`;
    const res = await http().post('/api/auth/register').send({ email, password: 'correct horse battery', businessName: 'ABC Furniture' });
    return { email, auth: { Authorization: `Bearer ${res.body.accessToken}` } };
  }

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = mod.createNestApplication();
    configureApp(app);
    await app.init();
  });
  afterAll(() => app.close());

  it('needs a signed-in user', async () => {
    await http().get('/api/account/profile').expect(401);
  });

  it('saves details, clears emptied ones and keeps each account to itself', async () => {
    const a = await signUp();
    const b = await signUp();
    const first = await http().get('/api/account/profile').set(a.auth).expect(200);
    expect(first.body).toMatchObject({ email: a.email, businessName: 'ABC Furniture', fullName: null });
    await http().put('/api/account/profile').set(a.auth).send({ ...blank, fullName: ' Asha Rao ', phone: '+91 98765 43210' }).expect(200);
    const again = await http().put('/api/account/profile').set(a.auth).send({ ...blank, fullName: 'Asha Rao' }).expect(200);
    expect(again.body).toMatchObject({ fullName: 'Asha Rao', phone: null });
    const other = await http().get('/api/account/profile').set(b.auth).expect(200);
    expect(other.body.fullName).toBeNull();
  });

  it('refuses bad values and unknown fields', async () => {
    const a = await signUp();
    await http().put('/api/account/profile').set(a.auth).send({ ...blank, phone: 'call me' }).expect(400);
    await http().put('/api/account/profile').set(a.auth).send({ ...blank, userId: 'someone-else' }).expect(400);
  });
});
