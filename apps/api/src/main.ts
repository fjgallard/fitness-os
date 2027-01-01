import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';

/**
 * Minimal Express response header interface used to set cache headers
 * without relying on transitive `@types/express` imports under strict pnpm.
 */
interface CacheableResponse {
  setHeader(name: string, value: string): unknown;
}

/**
 * Boots the Fitness OS NestJS Express server with the `/api` prefix and
 * strict `Cache-Control: private, no-store` headers so Firebase Hosting
 * never caches authenticated or dynamic API responses.
 */
async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const globalPrefix = 'api';

  app.setGlobalPrefix(globalPrefix);
  app.use(
    (_request: unknown, response: CacheableResponse, next: () => void) => {
      response.setHeader('Cache-Control', 'private, no-store');
      next();
    },
  );

  const port = Number(process.env['PORT'] ?? 3000);
  await app.listen(port, '0.0.0.0');

  if (process.env['NX_READY_SIGNAL_SOCKET']) {
    try {
      const load = new Function('s', 'return import(s)') as (
        moduleName: string,
      ) => Promise<{ emitReadySignal(server: unknown): boolean }>;
      (await load('@nx/js/ready-signal')).emitReadySignal(app.getHttpServer());
    } catch {
      // @nx/js ready signal is optional outside Nx serve.
    }
  }

  Logger.log(
    `Fitness OS API running on http://localhost:${port}/${globalPrefix}`,
  );
}

void bootstrap();
