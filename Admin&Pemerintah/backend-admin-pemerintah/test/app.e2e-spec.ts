import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';

describe('Akses role & legalitas (e2e)', () => {
  let app: INestApplication;
  let adminToken = '';
  let govToken = '';
  let ownerToken = '';
  let ownerId = '';

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();

    const admin = await request(app.getHttpServer()).post('/api/auth/login').send({ email: 'admin@navibiz.id', password: 'password123' });
    adminToken = admin.body.token;
    const gov = await request(app.getHttpServer()).post('/api/auth/login').send({ email: 'pemerintah@navibiz.id', password: 'password123' });
    govToken = gov.body.token;
    const owner = await request(app.getHttpServer()).post('/api/auth/login').send({ email: 'rina0@email.com', password: process.env.LOCAL_OWNER_PASSWORD ?? 'password123' });
    ownerToken = owner.body.data?.accessToken;
  });

  afterAll(async () => {
    await app?.close();
  });

  it('admin tidak bisa mengakses endpoint pemerintah', async () => {
    await request(app.getHttpServer()).get('/api/government/businesses').set('Authorization', `Bearer ${adminToken}`).expect(403);
  });

  it('pemerintah tidak bisa mengakses endpoint admin', async () => {
    await request(app.getHttpServer()).get('/api/admin/users').set('Authorization', `Bearer ${govToken}`).expect(403);
  });

  it('pemerintah melihat daftar UMKM dengan ringkasan legalitas', async () => {
    const res = await request(app.getHttpServer()).get('/api/government/businesses').set('Authorization', `Bearer ${govToken}`).expect(200);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0].legalStatus).toHaveProperty('nib');
    ownerId = res.body[0].id;
  });

  it('pemerintah tidak bisa memverifikasi dengan keputusan tanpa alasan tolak', async () => {
    const res = await request(app.getHttpServer())
      .patch(`/api/government/businesses/${ownerId}/documents/nib/verify`)
      .set('Authorization', `Bearer ${govToken}`)
      .send({ decision: 'rejected', note: '' });
    expect(res.status).toBe(400);
  });

  it('pemilik UMKM hanya bisa mengakses data roadmap miliknya', async () => {
    const stage4 = await request(app.getHttpServer()).get('/api/roadmap/stage-4').set('Authorization', `Bearer ${ownerToken}`).expect(200);
    expect(stage4.body.data).toHaveLength(3);

    const me = await request(app.getHttpServer()).get('/api/profile/me').set('Authorization', `Bearer ${ownerToken}`).expect(200);
    expect(me.body.data.email).toBe('rina0@email.com');

    await request(app.getHttpServer()).get('/api/government/businesses').set('Authorization', `Bearer ${ownerToken}`).expect(403);
  });
});
