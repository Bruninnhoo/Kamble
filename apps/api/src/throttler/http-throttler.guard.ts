import { ExecutionContext, Injectable } from '@nestjs/common'
import { ThrottlerGuard } from '@nestjs/throttler'

/** Default limit for every HTTP route, per IP. */
export const DEFAULT_THROTTLE = { ttl: 60_000, limit: 60 }

/** Stricter limit for the public auth routes, per IP. */
export const AUTH_THROTTLE = { default: { ttl: 60_000, limit: 10 } }

/**
 * ThrottlerGuard reads an HTTP request and response, so as a global guard
 * it would break the socket gateway. Socket events are left out here.
 */
@Injectable()
export class HttpThrottlerGuard extends ThrottlerGuard {
  canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') return Promise.resolve(true)
    return super.canActivate(context)
  }
}
