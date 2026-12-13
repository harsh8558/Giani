import {
  Injectable,
  CanActivate,
  ExecutionContext,
  SetMetadata,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService, Principal } from '../modules/auth/auth.service';

export const Requires = (permission: string) =>
  SetMetadata('requires', permission);
export type RequestContext = {
  headers: Record<string, string | undefined>;
  params: Record<string, string>;
  principal: Principal;
};

export function allows(
  actor: Principal,
  permission: string,
  outletId?: string,
) {
  if (permission === 'session.self') return true;
  if (actor.panel === 'franchise') {
    return (
      permission === 'outlet.view' &&
      !!outletId &&
      actor.outletIds.includes(outletId)
    );
  }
  return (
    actor.capabilities.includes('*') || actor.capabilities.includes(permission)
  );
}

export function cookie(req: RequestContext, name: string) {
  const value = req.headers.cookie
    ?.split(';')
    .map((s) => s.trim())
    .find((s) => s.startsWith(name + '='));
  if (!value) throw new UnauthorizedException({ code: 'SESSION_INVALID' });
  return value.slice(name.length + 1);
}

@Injectable()
export class AccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AuthService,
  ) {}
  async canActivate(context: ExecutionContext) {
    const required = this.reflector.get<string>(
      'requires',
      context.getHandler(),
    );
    const request = context.switchToHttp().getRequest<RequestContext>();
    if (!required) throw new ForbiddenException({ code: 'ACCESS_DENIED' });
    if (
      required === 'session.login' ||
      required === 'session.refresh' ||
      required === 'session.logout'
    ) {
      // No cross-origin preflight is allowed. Session writes require an explicit app request.
      if (request.headers['x-gianis-request'] !== '1')
        throw new ForbiddenException({ code: 'REQUEST_DENIED' });
      return true;
    }
    request.principal = await this.auth.principal(
      cookie(request, 'gianis_access'),
    );
    if (!allows(request.principal, required, request.params.outletId))
      throw new ForbiddenException({ code: 'ACCESS_DENIED' });
    return true;
  }
}
