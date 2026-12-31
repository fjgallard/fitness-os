import { Controller, Get } from '@nestjs/common';
import {
  HealthResponseSchema,
  type HealthResponse,
} from '@fitnessos/shared/contracts';
import { Public } from '../../common/decorators/public.decorator';

/**
 * Exposes the public readiness endpoint used by Cloud Run and local checks.
 */
@Controller('health')
export class HealthController {
  /**
   * Returns a contract validated readiness payload with the current UTC timestamp.
   */
  @Public()
  @Get()
  public getHealth(): HealthResponse {
    return HealthResponseSchema.parse({
      status: 'ok',
      service: 'fitnessos-api',
      timestamp: new Date().toISOString(),
    });
  }
}
