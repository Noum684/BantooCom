"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
require("reflect-metadata");
const path_1 = require("path");
const helmet = require('helmet');
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    if (process.env.TRUST_PROXY)
        app.set('trust proxy', Number(process.env.TRUST_PROXY) || 1);
    app.disable('x-powered-by');
    app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
    app.useBodyParser('json', { limit: '1mb' });
    app.useBodyParser('urlencoded', { extended: true, limit: '1mb' });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    const origins = (process.env.CORS_ORIGINS || process.env.FRONTEND_URL || '')
        .split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean);
    if (origins.length) {
        app.enableCors({
            origin: origins,
            methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
            allowedHeaders: ['Content-Type', 'Authorization'],
            maxAge: 600,
        });
    }
    else {
        console.warn('⚠  CORS_ORIGINS / FRONTEND_URL non définis : CORS ouvert à tous les sites. À corriger en production.');
        app.enableCors();
    }
    app.useStaticAssets((0, path_1.join)(__dirname, '..', 'uploads'), { prefix: '/uploads/' });
    await app.listen(process.env.PORT ?? 3000);
    console.log(` API démarrée sur le port ${process.env.PORT ?? 3000}`);
}
bootstrap();
//# sourceMappingURL=main.js.map