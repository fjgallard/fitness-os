import { Module } from '@nestjs/common';
import { APP_GUARD, APP_PIPE } from '@nestjs/core';
import { ZodValidationPipe } from 'nestjs-zod';
import { DefaultAuthGuard } from '../common/guards/default-auth.guard';
import { HealthModule } from '../modules/health/health.module';

/**
 * Root NestJS modular monolith wiring global Zod validation, default deny auth,
 * and domain modules.
 */
@Module({
  imports: [HealthModule],
  providers: [
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe,
    },
    {
      provide: APP_GUARD,
      useClass: DefaultAuthGuard,
    },
  ],
})
export class AppModule {}
