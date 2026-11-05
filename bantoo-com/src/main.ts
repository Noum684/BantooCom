import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import 'reflect-metadata';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
// require() : fonctionne quelle que soit la config esModuleInterop du projet.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const helmet = require('helmet');

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Derrière un proxy (Render, Nginx…) : TRUST_PROXY=1 pour que req.ip soit la vraie IP du client
  // (indispensable aux limites de débit).
  if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1);
  app.disable('x-powered-by');

  // En-têtes HTTP de sécurité (nosniff, HSTS, frame-ancestors, …). `cross-origin` : le front, sur un autre domaine, affiche les images de /uploads.
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

  // Corps de requête limités : une API JSON n'a pas besoin de plus de 1 Mo (les images passent par multer).
  app.useBodyParser('json', { limit: '1mb' });
  app.useBodyParser('urlencoded', { extended: true, limit: '1mb' });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // CORS : seuls les sites listés peuvent appeler l'API depuis un navigateur.
  // CORS_ORIGINS="https://app.exemple.com,https://www.exemple.com" (à défaut : FRONTEND_URL).
  const origins = (process.env.CORS_ORIGINS || process.env.FRONTEND_URL || '')
    .split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean);
  if (origins.length) {
    app.enableCors({
      origin: origins,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      maxAge: 600,
    });
  } else {
    console.warn('⚠  CORS_ORIGINS / FRONTEND_URL non définis : CORS ouvert à tous les sites. À corriger en production.');
    app.enableCors();
  }

  app.useStaticAssets(join(__dirname, '..', 'uploads'), { prefix: '/uploads/' });

  await app.listen(process.env.PORT ?? 3000);
  console.log(` API démarrée sur le port ${process.env.PORT ?? 3000}`);
}
bootstrap();
