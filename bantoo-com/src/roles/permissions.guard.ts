import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSION_KEY, RESOURCE_KEY } from './permissions.decorator';
import { PermissionsService } from './permissions.service';

const ACTION: Record<string, string> = { GET: 'read', HEAD: 'read', POST: 'write', PUT: 'write', PATCH: 'write', DELETE: 'delete' };

/** À placer APRÈS JwtAuthGuard : @UseGuards(JwtAuthGuard, PermissionsGuard). Sans décorateur, la route reste ouverte à tout utilisateur connecté. */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector, private permissions: PermissionsService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const targets = [ctx.getHandler(), ctx.getClass()];
    let needed = this.reflector.getAllAndOverride<string | undefined>(PERMISSION_KEY, targets);
    if (!needed) {
      const resource = this.reflector.getAllAndOverride<string | undefined>(RESOURCE_KEY, targets);
      if (!resource) return true;
      const method = ctx.switchToHttp().getRequest().method as string;
      needed = `${resource}:${ACTION[method] ?? 'write'}`;
    }

    const userId = ctx.switchToHttp().getRequest().user?.userId;
    if (!userId) throw new UnauthorizedException();

    const access = await this.permissions.resolve(userId);
    if (access.full || access.permissions.includes(needed)) return true;
    throw new ForbiddenException(`Permission requise : ${needed}`);
  }
}
