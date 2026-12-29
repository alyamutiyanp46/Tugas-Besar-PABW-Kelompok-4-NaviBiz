import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { createTestDatabase, setTestDatabaseEnv } from './pg-mem.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    setTestDatabaseEnv();
    createTestDatabase();
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  it('/api/health (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/health')
      .expect(200)
      .expect((res) => {
        expect(res.body.status).toBe('ok');
      });
  });

  it('data seed Supabase tersedia di katalog UMKM', () => {
    return request(app.getHttpServer())
      .get('/api/umkm')
      .expect(200)
      .expect((res) => {
        expect(res.body.items.length).toBeGreaterThan(0);
      });
  });

  it('login konsumen demo mengembalikan accessToken', () => {
    return request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        phone: '81234567890',
        email: 'budi.setiawan@example.com',
        password: 'password123',
      })
      .expect(200)
      .expect((res) => {
        expect(typeof res.body.accessToken).toBe('string');
        expect(res.body.user.email).toBe('budi.setiawan@example.com');
      });
  });

  afterAll(async () => {
    await app.close();
  });
});
