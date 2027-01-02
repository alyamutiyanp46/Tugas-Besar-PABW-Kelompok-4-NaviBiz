import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ValidationError } from 'class-validator';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: true });
  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: (errors: ValidationError[]) => {
        const fieldErrors: Record<string, string> = {};
        const walk = (list: ValidationError[]) => {
          for (const err of list) {
            if (err.constraints) fieldErrors[err.property] = Object.values(err.constraints)[0];
            if (err.children?.length) walk(err.children);
          }
        };
        walk(errors);
        return new BadRequestException({ message: 'Validasi gagal.', errors: fieldErrors });
      },
    }),
  );

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`API jalan di http://localhost:${port}`);
}
await bootstrap();
