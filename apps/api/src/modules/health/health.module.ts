import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';

/**
 * Domain module owning API readiness and liveness endpoints.
 */
@Module({
  controllers: [HealthController],
})
export class HealthModule {}
