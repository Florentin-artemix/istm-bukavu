import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { env } from './config/env';
import { StructuredLogger } from './observability/logger';
import { RequestIdInterceptor } from './common/interceptors/request-id.interceptor';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { GlobalHttpExceptionFilter } from './common/filters/http-exception.filter';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const logger = new StructuredLogger();
  const app = await NestFactory.create(AppModule, { logger });

  // Sécurité HTTP
  app.use(helmet());
  app.use(cookieParser());

  // CORS configuré avec allowlist
  app.enableCors({
    origin: [env.WEB_ORIGIN],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Request-Id'],
  });

  // Préfixe d'API REST versionné
  app.setGlobalPrefix('api/v1');

  // Intercepteurs et Filtres Globaux
  app.useGlobalInterceptors(new RequestIdInterceptor(), new ResponseInterceptor());
  app.useGlobalFilters(new GlobalHttpExceptionFilter());

  const port = env.PORT;
  await app.listen(port);

  logger.log(
    `🚀 Serveur API REST ISTM-Bukavu démarré sur http://localhost:${port}/api/v1`,
    'Bootstrap',
  );
}

bootstrap();
