import { z } from 'zod';

/**
 * Shared contract schema for the NestJS `/api/health` readiness endpoint.
 */
export const HealthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.literal('fitnessos-api'),
  timestamp: z.string().datetime(),
});

/**
 * Inferred response type for the `/api/health` endpoint shared by Angular and NestJS.
 */
export type HealthResponse = z.infer<typeof HealthResponseSchema>;
