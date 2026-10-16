import type { INestApplication } from '@nestjs/common';
import type { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import type { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import type { LocalDeploymentProvider } from '@website-platform/deployment';
import { LOCAL_PROVIDER } from './deployments/deployment-providers';
import { siteHostMiddleware } from './deployments/site-host.middleware';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { APP_CONFIG } from './config/config.module';
import type { AppConfig } from './config/env';

/** Cross-cutting HTTP setup shared by the real server (main.ts) and the e2e tests. */
export function configureApp(app: INestApplication): void {
  const config = app.get<AppConfig>(APP_CONFIG);
  const express = app as NestExpressApplication;

  if (config.TRUST_PROXY_HOPS > 0) express.set('trust proxy', config.TRUST_PROXY_HOPS);
  express.disable('x-powered-by');

  // Locally hosted tenant sites ({label}.SUBDOMAIN_BASE) are answered before any API middleware.
  app.use(siteHostMiddleware(app.get<LocalDeploymentProvider>(LOCAL_PROVIDER), config.SUBDOMAIN_BASE));

  app.setGlobalPrefix('api');
  app.use(helmet());
  app.use(cookieParser());
  // Credentialed CORS only for the platform app. The public storefront endpoints (called from
  // customers' published sites on arbitrary origins) get open, credential-less CORS.
  app.enableCors((req: { url?: string }, cb: (err: Error | null, options: CorsOptions) => void) => {
    const isPublic = (req.url ?? '').startsWith('/api/public/');
    cb(null, isPublic ? { origin: true, credentials: false, methods: ['GET', 'POST'] } : { origin: [config.PLATFORM_APP_URL], credentials: true });
  });
  app.useGlobalFilters(new AllExceptionsFilter());
  app.enableShutdownHooks();
}
