import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_ROUTE_KEY } from '../decorators/public.decorator';

/**
 * Global default deny guard that allows only `@Public()` routes until Slice 1
 * wires Firebase Admin SDK ID token and `invited: true` claim verification.
 */
@Injectable()
export class DefaultAuthGuard implements CanActivate {
  /**
   * NestJS metadata reflector used to inspect `@Public()` route decorators.
   */
  private readonly reflector: Reflector;

  /**
   * Initializes the guard with the NestJS Reflector.
   */
  public constructor(reflector: Reflector) {
    this.reflector = reflector;
  }

  /**
   * Permits routes decorated with `@Public()` and rejects all other requests.
   */
  public canActivate(context: ExecutionContext): boolean {
    const isPublicRoute = this.reflector.getAllAndOverride<boolean>(
      IS_PUBLIC_ROUTE_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (isPublicRoute) {
      return true;
    }

    throw new UnauthorizedException(
      'Authentication is required for this endpoint.',
    );
  }
}
