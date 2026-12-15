import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PermissionsService } from './permissions.service';
export declare class PermissionsGuard implements CanActivate {
    private reflector;
    private permissions;
    constructor(reflector: Reflector, permissions: PermissionsService);
    canActivate(ctx: ExecutionContext): Promise<boolean>;
}
