import { SetMetadata } from '@nestjs/common';

/**
 * Metadata key marking a NestJS route handler or controller as publicly accessible.
 */
export const IS_PUBLIC_ROUTE_KEY = 'isPublicRoute';

/**
 * Marks a NestJS route as exempt from the global default deny auth guard.
 */
export function Public(): ReturnType<typeof SetMetadata> {
  return SetMetadata(IS_PUBLIC_ROUTE_KEY, true);
}
