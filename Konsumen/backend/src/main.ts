import 'reflect-metadata';
import { UnprocessableEntityException, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { mkdirSync } from 'node:fs';
import { AppModule } from './app.module.js';
import { resolveUploadDir } from './common/utils/paths.js';
import { flattenValidationErrors } from './common/utils/validation.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);

  const apiPrefix = config.get<string>('API_PREFIX', 'api');
  app.setGlobalPrefix(apiPrefix);

  const corsOrigin = config.get<string>('CORS_ORIGIN', '*');
  app.enableCors({
    origin:
      corsOrigin === '*'
        ? true
        : corsOrigin.split(',').map((origin) => origin.trim()),
    // Frontend Pemilik UMKM (versi lama) memakai axios `withCredentials: true`.
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: (errors) =>
        new UnprocessableEntityException({
          message: 'Data yang dikirim tidak valid.',
          fieldErrors: flattenValidationErrors(errors),
        }),
    }),
  );

  // File upload disajikan di /api/uploads/<nama-file>.
  const uploadDir = resolveUploadDir(config.get<string>('UPLOAD_DIR', 'uploads'));
  mkdirSync(uploadDir, { recursive: true });
  app.useStaticAssets(uploadDir, { prefix: `/${apiPrefix}/uploads` });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('NaviBiz API')
    .setDescription('Backend NaviBiz (Konsumen & Pemilik UMKM) — NestJS + TypeORM + Supabase PostgreSQL')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup(`${apiPrefix}/docs`, app, document);

  const port = Number(config.get<string>('PORT', '3000'));
  await app.listen(port);
  console.log(`NaviBiz API siap di http://localhost:${port}/${apiPrefix}`);
  console.log(`Dokumentasi API: http://localhost:${port}/${apiPrefix}/docs`);
}

void bootstrap();
